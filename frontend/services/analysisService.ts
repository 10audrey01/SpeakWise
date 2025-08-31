import { AnalysisCompletedResponse, AnalysisJobStatusResponse } from "@/types/AnalysisResultData";

// CHANGE TO BACKEND IP ADDRESS
const API_BASE_URL = 'http://localhost:8000'; 

export type AudioFileObject = {
  uri: string;
  name: string;
  type: string;
};


/**
 * Submit an audio file for pronunciation analysis
 * @param referenceText The text that should be pronounced
 * @param audioFile The audio file containing the pronunciation
 * @returns Promise with the analysis job information
 */
export async function submitAnalysis (
  referenceText: string,
  audioFile: AudioFileObject
): Promise<AnalysisJobStatusResponse>{
  // Match backend expectation for form-data
  const formData = new FormData();
  formData.append('referenceText', referenceText);
  
  // Create a proper blob/file from the audio file URI
  const response = await fetch(audioFile.uri);
  const blob = await response.blob();
  formData.append('audioData', blob, audioFile.name);
  
  console.log('Submitting analysis with:', { referenceText, fileName: audioFile.name });
  
  const apiResponse = await fetch(`${API_BASE_URL}/analysis`, {
    method: 'POST',
    body: formData,
  });
  
  if (!apiResponse.ok) {
    const errorText = await apiResponse.text();
    console.error('Analysis submission failed:', errorText);
    throw new Error(`Failed to submit analysis: ${apiResponse.status} - ${errorText}`);
  }
  
  const result: AnalysisJobStatusResponse = await apiResponse.json();
  return result;
};

/**
 * Check the status of an analysis job or get the completed results
 * @param analysisId The ID of the analysis job
 * @returns Promise with either job status or completed results
 */
export async function getAnalysisResult(
  analysisId: string
): Promise<AnalysisJobStatusResponse | AnalysisCompletedResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/analysis/${analysisId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to submit analysis: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
