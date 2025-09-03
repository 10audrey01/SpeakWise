import asyncio
import uuid
from contextlib import asynccontextmanager
from typing import List

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware  # Import the CORS middleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

# Import the analysis function from our separate processing script
from processing import analyze_speech

# --- Pydantic Models for OpenAPI/Swagger Documentation ---
# These models define the structure and provide examples for the API documentation.

class PhonemeError(BaseModel):
    intended: str = Field(..., example="sh")
    given: str = Field(..., example="s")
    position: int = Field(..., example=1)

class AnalysisResultData(BaseModel):
    isCorrect: bool = Field(..., example=False)
    referenceText: str = Field(..., example="She sells seashells by the seashore.")
    phonemeTranscription: List[str] = Field(..., example=['sh', 'ē', 's', 'e', 'l', 'z'])
    overallScore: float = Field(..., example=85.3)
    potentialIssues: List[str] = Field(..., example=["Imprecise consonants", "Slow rate"])
    phonemeErrors: List[PhonemeError]

class CompletedResponse(BaseModel):
    analysisId: str = Field(..., example="a1b2c3d4-e5f6-7890-1234-567890abcdef")
    status: str = Field("completed", example="completed")
    referenceText: str = Field(..., example="She sells seashells")
    result: AnalysisResultData

class CompletedResponse(BaseModel):
    analysisId: str
    status: str
    referenceText: str
    result: AnalysisResultData

    class Config:
        schema_extra = {
            "example": {
                "analysisId": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
                "status": "completed",
                "referenceText": "She sells seashells",
                "result": {
                    "isCorrect": False,
                    "referenceText": "She sells seashells by the seashore.",
                    "phonemeTranscription": ['sh', 'ē', 's', 'e', 'l', 'z', 's', 'ē', 'sh', 'e', 'l', 'z', 'b', 'ī', 'th_v', 'e', 's', 'ē', 'sh', 'or'],
                    "overallScore": 85.3,
                    "potentialIssues": [
                        "Imprecise consonants",
                        "Slow rate"
                    ],
                    "phonemeErrors": [
                        {
                            "intended": "sh",
                            "given": "s",
                            "position": 1
                        },
                        {
                            "intended": "ē",
                            "given": "e",
                            "position": 8
                        }
                    ]
                }
            }
        }


class JobStatusResponse(BaseModel):
    analysisId: str = Field(..., example="a1b2c3d4-e5f6-7890-1234-567890abcdef")
    status: str = Field(..., example="queued")
    message: str = Field(..., example="Your request is in the queue. Position: 1")



# --- In-memory "database" and Queue Setup ---
jobs = {}
analysis_queue = asyncio.Queue()

async def analysis_worker():
    """
    A background worker that pulls jobs from the queue and processes them.
    """
    print("Analysis worker started.")
    while True:
        analysis_id = await analysis_queue.get()
        print(f"Worker picked up job: {analysis_id}")
        
        jobs[analysis_id]["status"] = "processing"
        
        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(
            None, 
            analyze_speech, 
            jobs[analysis_id]["reference_text"], # Reference text (intended transcription)
            jobs[analysis_id]["audio_data"] # Audio data (user pronounced)
        )

        
        jobs[analysis_id]["status"] = "completed"
        jobs[analysis_id]["result"] = result
        
        analysis_queue.task_done()
        print(f"Worker finished job: {analysis_id}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # This code runs on startup
    asyncio.create_task(analysis_worker())
    yield

    # This code runs on shutdown
    print("Analysis worker shutting down.")


app = FastAPI(lifespan=lifespan)

# --- CORS Middleware Setup ---
# The "*" allows requests from any origin, which is fine for local development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/analysis", response_model=JobStatusResponse, status_code=202)
async def start_analysis(referenceText: str = Form(...), audioData: UploadFile = File(None)):
    """
    Accepts a new analysis request and adds it to the processing queue.
    """
    analysis_id = str(uuid.uuid4())
    queue_position = analysis_queue.qsize() + 1
    
    #read the file content
    audio_bytes = await audioData.read()

    # Store initial job info
    jobs[analysis_id] = {
        "status": "queued",
        "reference_text": referenceText,
        "queue_position": queue_position,
        "audio_data": audio_bytes 
    }


    await analysis_queue.put(analysis_id)
    
    print(f"Queued job: {analysis_id} at position {queue_position}")
    
    return JSONResponse(
        status_code=202,
        content={
            "analysisId": analysis_id,
            "status": "queued",
            "message": f"Your request is in the queue. Position: {queue_position}"
        }
    )

@app.get("/analysis/{analysisId}", response_model=CompletedResponse,
         responses={202: {"model": JobStatusResponse, "description": "Analysis is in progress."}})
async def get_analysis_results(analysisId: str):
    """
    Checks the status of a job and returns the result if completed.
    """
    job = jobs.get(analysisId)
    if not job:
        raise HTTPException(status_code=404, detail="Analysis ID not found")

    status = job["status"]
    
    if status == "queued":
        return JSONResponse(
            status_code=202,
            content={
                "analysisId": analysisId,
                "status": "queued",
                "message": "Request is still in the queue. Please check back shortly."
            }
        )
    elif status == "processing":
        return JSONResponse(
            status_code=202,
            content={
                "analysisId": analysisId,
                "status": "processing",
                "message": "Your request is currently being processed."
            }
        )
    elif status == "completed":
        return {
            "analysisId": analysisId,
            "status": "completed",
            "referenceText": job.get("reference_text"),
            "result": job.get("result")
        }

@app.get("/")
async def root():
    return {"message": "Pronunciation Analysis API is running."}
