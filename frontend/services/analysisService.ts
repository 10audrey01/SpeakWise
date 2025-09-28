import { AnalysisCompletedResponse, AnalysisJobStatusResponse } from '@/types/AnalysisResultData';

import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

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
export async function submitAnalysis(
  referenceText: string,
  audioFile: AudioFileObject,
): Promise<AnalysisJobStatusResponse> {
  // Match backend expectation for form-data
  const formData = new FormData();
  formData.append('referenceText', referenceText);
  formData.append('audioData', {
    uri: audioFile.uri,
    name: audioFile.name,
    type: audioFile.type,
  } as any);
  console.log(formData);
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
 * Check the status of an analysis job or get the completed results
 * @param analysisId The ID of the analysis job
 * @returns Promise with either job status or completed results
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
    console.log(error);
    throw error;
  }
} // make sure you have db exported

/**
 * Save feedback result to Firestore under the user's document
 * @param uid The user's UID
 * @param result The feedback result data to save
 */
export const saveFeedbackResult = async (uid: string, result: FeedbackResultEntry) => {
  try {
    const feedbackRef = collection(db, 'users', uid, 'feedback');
    await addDoc(feedbackRef, {
      ...result,
      createdAt: serverTimestamp(),
    });
    console.log('Feedback saved to Firebase!');
  } catch (error) {
    console.error('Error saving feedback to Firebase:', error);
  }
};
