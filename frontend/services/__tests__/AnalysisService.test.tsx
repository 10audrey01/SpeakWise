/**
 * @file services/__tests__/AnalysisService.test.tsx
 * Covers submitAnalysis, getAnalysisResult, saveFeedbackResult.
 */

import type { AnalysisJobStatusResponse } from '@/types/AnalysisResultData';
import type { FeedbackResultEntry } from '@/types/feedbackHistoryData';

// -------- Firestore mocks (mock* names are allowed by Jest) --------
const mockAddDoc = jest.fn();
const mockCollection = jest.fn((...args: any[]) => ({ __ref: args }));
const mockServerTimestamp = jest.fn(() => 'MOCK_TS');

jest.mock('firebase/firestore', () => ({
  addDoc: (...args: any[]) => mockAddDoc(...args),
  collection: (...args: any[]) => mockCollection(...args),
  serverTimestamp: () => mockServerTimestamp(),
}));

// Mock db export
jest.mock('../../config/firebaseConfig', () => ({
  db: { __db: true },
}));

// -------- Global FormData & fetch --------
class MockFormData {
  fields: Array<[string, any]> = [];
  append(key: string, value: any) {
    this.fields.push([key, value]);
  }
}
(global as any).FormData = MockFormData;

const mockFetch = jest.fn();
(global as any).fetch = mockFetch;

describe('analysisService', () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    jest.resetModules();         // ensure fresh module evaluation
    jest.clearAllMocks();
    process.env = { ...OLD_ENV, EXPO_PUBLIC_API_BASE_URL: 'https://api.example.test' };
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  test('submitAnalysis → success: posts FormData and returns JSON', async () => {
    const payload: AnalysisJobStatusResponse = { analysisId: 'abc123', status: 'queued' } as any;
    mockFetch.mockResolvedValue({ ok: true, json: async () => payload });

    // require AFTER env is set
    const svc = require('../analysisService');

    const res = await svc.submitAnalysis('Hello world', {
      uri: 'file:///audio.wav',
      name: 'audio.wav',
      type: 'audio/wav',
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0];

    expect(url).toBe('https://api.example.test/analysis');
    expect(init.method).toBe('POST');
    expect(init.body).toBeInstanceOf(MockFormData);

    const keys = (init.body as MockFormData).fields.map(([k]) => k);
    expect(keys).toEqual(expect.arrayContaining(['referenceText', 'audioData']));
    expect(res).toEqual(payload);
  });

  test('submitAnalysis → failure throws with status', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 500 });

    const svc = require('../analysisService');

    await expect(
      svc.submitAnalysis('Fail', { uri: 'x', name: 'x.wav', type: 'audio/wav' }),
    ).rejects.toThrow('Failed to submit analysis: 500');
  });

  test('getAnalysisResult → success returns JSON', async () => {
    const payload = { status: 'completed', feedback: { overallScore: 93 } };
    mockFetch.mockResolvedValue({ ok: true, json: async () => payload });

    const svc = require('../analysisService');

    const result = await svc.getAnalysisResult('job-42');

    expect(mockFetch).toHaveBeenCalledWith('https://api.example.test/analysis/job-42', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    expect(result).toEqual(payload);
  });

  test('getAnalysisResult → non-ok throws', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 404 });

    const svc = require('../analysisService');

    await expect(svc.getAnalysisResult('missing')).rejects.toThrow('Failed to submit analysis: 404');
  });

  test('saveFeedbackResult → writes doc with server timestamp', async () => {
    const svc = require('../analysisService');

    // omit createdAt (service sets serverTimestamp)
    const entry: FeedbackResultEntry = {
      analysisId: 'abc',
      status: 'completed',
      feedback: { isCorrect: true, overallScore: 88, potentialIssues: [], words: [] },
      referenceText: 'hola',
      graphemeAlignment: [],
      errors: [],
      result: { isCorrect: true, overallScore: 88, potentialIssues: [], words: [] },
    } as any;

    await svc.saveFeedbackResult('uid-123', entry);

    expect(mockCollection).toHaveBeenCalledWith({ __db: true }, 'users', 'uid-123', 'feedback');
    expect(mockServerTimestamp).toHaveBeenCalled();

    expect(mockAddDoc).toHaveBeenCalledTimes(1);
    const [refArg, dataArg] = mockAddDoc.mock.calls[0];
    expect(refArg).toEqual({ __ref: [{ __db: true }, 'users', 'uid-123', 'feedback'] });
    expect(dataArg).toEqual(expect.objectContaining({ ...entry, createdAt: 'MOCK_TS' }));
  });
});
