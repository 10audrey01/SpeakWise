/**
 * Service functions for submitting audio to the backend for analysis and
 * persisting feedback results to Firestore.
 */
import { AnalysisCompletedResponse, AnalysisJobStatusResponse } from '@/types/AnalysisResultData';

import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';

/** Base URL for the backend API, sourced from Expo public env vars. */
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

/** Shape of a file object used for multipart upload to the analysis API. */
export type AudioFileObject = {
  uri: string;
  name: string;
  type: string;
};

/**
 * Submit an audio file for pronunciation analysis.
 *
 * @param referenceText Text the user was asked to pronounce.
 * @param audioFile File object (uri/name/type) with the recorded audio.
 * @returns Promise resolving to analysis job information.
 */
export async function submitAnalysis(
  referenceText: string,
  audioFile: AudioFileObject,
): Promise<AnalysisJobStatusResponse> {
  const formData = new FormData();
  formData.append('referenceText', referenceText);
  formData.append('audioData', {
    uri: audioFile.uri,
    name: audioFile.name,
    type: audioFile.type,
  } as any);
  const response = await fetch(`${API_BASE_URL}/analysis`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    throw new Error(`Failed to submit analysis: ${response.status}`);
  }
  const result: AnalysisJobStatusResponse = await response.json();
  return result;
}

/**
 * Check the status of an analysis job or get the completed results.
 *
 * @param analysisId Analysis job ID returned by submitAnalysis.
 * @returns Promise resolving to job status or completed results.
 */
export async function getAnalysisResult(
  analysisId: string,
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
    throw error;
  }
} // make sure you have db exported

/**
 * Save feedback result to Firestore under the user's document.
 *
 * @param uid Firebase Authentication user UID.
 * @param result Feedback result data to persist.
 */
export const saveFeedbackResult = async (uid: string, result: FeedbackResultEntry) => {
  try {
    const feedbackRef = collection(db, 'users', uid, 'feedback');
    await addDoc(feedbackRef, {
      ...result,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
  }
};
