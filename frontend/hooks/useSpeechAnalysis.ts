import { auth } from '@/config/firebaseConfig';
import { AudioFileObject, getAnalysisResult, saveFeedbackResult, submitAnalysis } from '@/services/analysisService';
import { AnalysisCompletedResponse } from '@/types/AnalysisResultData';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';

// Custom hook to handle speech analysis API interactions
export default function useSpeechAnalysis() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [user, setUser] = useState(auth.currentUser);

  const POLL_INTERVAL = 1000; // 1 second
  const MAX_POLL_ATTEMPTS = 30; // Number of attempts before timeout

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return unsubscribe;
  }, []);

  /**
   * Submit speech for analysis and poll for results
   * @param {string} referenceText - The expected text that should match the audio
   * @param {AudioFileObject} audioFile - The audio file containing speech to be analyzed
   * @returns {Promise<AnalysisCompletedResponse | null>} Promise resolving to analysis results or null if failed
   */
  async function analyseSpeech(
    referenceText: string,
    audioFile: AudioFileObject,
  ): Promise<AnalysisCompletedResponse | null> {
    setIsLoading(true);
    setError(null);

    // Check user is logged in
    if (!user?.uid) {
      console.error('User not logged in.');
      setError('You must be logged in to analyse speech.');
      return null;
    }

    try {
      const submission = await submitAnalysis(referenceText, audioFile);
      const analysisId = submission.analysisId;
      const response = await pollForResult(analysisId);

      const feedbackResult: FeedbackResultEntry = {
        analysisId,
        status: response.status,
        feedback: response.result,
        referenceText,
        graphemeAlignment: response.graphemeAlignment,
        errors: response.errors,
      };

      const completedResponse: AnalysisCompletedResponse = {
        analysisId,
        status: response.status,
        result: response.result,
        referenceText,
        graphemeAlignment: response.graphemeAlignment,
        errors: response.errors,
      };

      // Save feedback in Firestore if user is logged in
      await saveFeedbackResult(user.uid, feedbackResult);

      return completedResponse;
    } catch (error) {
      // console.error(error);
      setError('Failed to analyse speech.');
      return null;
    } finally {
      setIsLoading(false);
    }
  }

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
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL));
    }
    throw new Error('Analysis did not complete within the allowed polling attempts.');
  }

  return { analyseSpeech, isLoading, error };
}
