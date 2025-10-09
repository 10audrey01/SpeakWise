"""Main FastAPI application for pronunciation analysis mock service.

Restored after refactor: includes job queuing, background worker, alignment enrichment
and precise per-phoneme character highlighting.
"""

import asyncio
import uuid
from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from processing import analyze_speech

class JobStatusResponse(BaseModel):
    analysisId: str = Field(..., example="uuid")
    status: str = Field(..., example="queued")
    message: str

class CompletedResponseModel(BaseModel):
    analysisId: str
    status: str
    referenceText: str
    result: dict
    graphemeAlignment: List[dict]
    errors: List[dict]

jobs = {}
analysis_queue = asyncio.Queue()


async def analysis_worker():
    """Background worker that processes queued analysis jobs."""
    print("Analysis worker started.")
    while True:
        analysis_id = await analysis_queue.get()
        job = jobs.get(analysis_id)
        if not job:
            analysis_queue.task_done()
            continue
        
        # Update job status and run the actual analysis
        job["status"] = "processing"
        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(
            None,
            analyze_speech,
            job["reference_text"],
            job["audio_data"],
        )
        job["result"] = result
        job["status"] = "completed"
        analysis_queue.task_done()
        print(f"Worker finished job: {analysis_id}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start background worker when app starts
    asyncio.create_task(analysis_worker())
    yield
    print("Shutdown: background worker will terminate with event loop.")


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def build_grapheme_alignment(reference_text: str, result_payload: dict):
    """Construct alignment list using detailed 'words' structure (preferred)."""
    alignments = []
    words = result_payload.get("words")
    if isinstance(words, list):
        for w_idx, w in enumerate(words):
            phonemes = w.get("phonemes") or []
            for p_idx, p in enumerate(phonemes):
                start_i = p.get("startCharIndex")
                end_i = p.get("endCharIndex")
                grapheme_slice = None
                
                # Make sure we have valid character indices
                if (
                    isinstance(start_i, int)
                    and isinstance(end_i, int)
                    and 0 <= start_i <= end_i < len(reference_text)
                ):
                    grapheme_slice = reference_text[start_i : end_i + 1]
                    
                alignments.append(
                    {
                        "wordIndex": w_idx,
                        "phonemeIndex": p_idx,
                        "phoneme": p.get("phoneme"),
                        "isCorrect": p.get("isCorrect"),
                        "given": p.get("given"),
                        "charRange": [start_i, end_i]
                        if grapheme_slice is not None
                        else None,
                        "graphemes": grapheme_slice,
                    }
                )
        return alignments
    # Fallback legacy path
    return []


def build_error_list(result_payload: dict):
    """Extract mispronunciation errors from analysis results."""
    errors_out = []
    for w_idx, w in enumerate(result_payload.get("words", [])):
        for p_idx, p in enumerate(w.get("phonemes", [])):
            if not p.get("isCorrect"):
                start_i = p.get("startCharIndex")
                end_i = p.get("endCharIndex")
                errors_out.append(
                    {
                        "type": "phoneme_mispronunciation",
                        "wordIndex": w_idx,
                        "phonemeIndex": p_idx,
                        "expected": p.get("phoneme"),
                        "observed": p.get("given"),
                        "charRange": [start_i, end_i]
                        if isinstance(start_i, int) and isinstance(end_i, int)
                        else None,
                    }
                )
    return errors_out


@app.post("/analysis", response_model=JobStatusResponse, status_code=202)
async def start_analysis(referenceText: str = Form(...), audioData: UploadFile = File(None)):
    """Queue a new pronunciation analysis job."""
    analysis_id = str(uuid.uuid4())
    queue_position = analysis_queue.qsize() + 1
    audio_bytes = await audioData.read() if audioData else b""
    
    # Store job details for worker to process
    jobs[analysis_id] = {
        "status": "queued",
        "reference_text": referenceText,
        "queue_position": queue_position,
        "audio_data": audio_bytes,
    }
    await analysis_queue.put(analysis_id)
    
    return JSONResponse(
        status_code=202,
        content={
            "analysisId": analysis_id,
            "status": "queued",
            "message": f"Your request is in the queue. Position: {queue_position}",
        },
    )


@app.get(
    "/analysis/{analysisId}",
    responses={
        202: {"model": JobStatusResponse, "description": "Analysis is in progress."},
        200: {"model": CompletedResponseModel},
    },
)
async def get_analysis_results(analysisId: str):
    """Get analysis results or current job status."""
    job = jobs.get(analysisId)
    if not job:
        raise HTTPException(status_code=404, detail="Analysis ID not found")

    status = job["status"]
    
    # Return appropriate response based on job status
    if status == "queued":
        return JSONResponse(
            status_code=202,
            content={
                "analysisId": analysisId,
                "status": "queued",
                "message": "Request is still in the queue. Please check back shortly.",
            },
        )
    if status == "processing":
        return JSONResponse(
            status_code=202,
            content={
                "analysisId": analysisId,
                "status": "processing",
                "message": "Your request is currently being processed.",
            },
        )
    
    # Job is completed - build full response with alignments and errors
    reference_text = job.get("reference_text", "")
    result_payload = job.get("result", {})
    grapheme_alignment = build_grapheme_alignment(reference_text, result_payload)
    errors = build_error_list(result_payload)
    
    return {
        "analysisId": analysisId,
        "status": "completed",
        "referenceText": reference_text,
        "result": result_payload,
        "graphemeAlignment": grapheme_alignment,
        "errors": errors,
    }


@app.get("/")
async def root():
    return {"message": "Pronunciation Analysis API is running."}

