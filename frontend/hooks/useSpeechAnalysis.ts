import { getAnalysisResult, submitAnalysis, AudioFileObject } from "@/services/analysisService";
import { AnalysisCompletedResponse, AnalysisResultData } from "@/types/AnalysisResultData";
import { useState } from "react";


// Custom hook to handle speech analysis API interactions
export default function useSpeechAnalysis() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const POLL_INTERVAL = 1000; // 1 seconds
  const MAX_POLL_ATTEMPTS = 30; // Number of attempts before timeout

  /**
   * Submit speech for analysis and poll for results
   * @param {string} referenceText - The expected text that should match the audio
   * @param {AudioFileObject} audioFile - The audio file containing speech to be analyzed
   * @returns {Promise<AnalysisResultData | null>} Promise resolving to analysis results or null if failed
   */
  async function analyseSpeech(referenceText: string, audioFile: AudioFileObject): Promise<AnalysisResultData | null>{
    setIsLoading(true);
    setError(null);
    try {
      const submission = await submitAnalysis(referenceText, audioFile);
  
      const analysisId = submission.analysisId;
      const response = await pollForResult(analysisId);
      const feedback = response.result;

      return feedback;
    } catch (error) {
      console.log(error);
      setError("Failed to analyse speech.");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Poll the analysis result endpoint until the analysis is complete or max attempts reached
   * @param {string} analysisId - Unique identifier for the analysis to poll
   * @returns {Promise<AnalysisCompletedResponse>} Promise resolving to completed analysis response
   */
  async function pollForResult(analysisId: string): Promise<AnalysisCompletedResponse> {
    for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
      const result = await getAnalysisResult(analysisId);
      
      if (result.status === 'completed') {
        return result as AnalysisCompletedResponse;
      }
      
      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL));
    }
    throw new Error("Analysis did not complete within the allowed polling attempts.");
  }
  return { analyseSpeech, isLoading, error };
};