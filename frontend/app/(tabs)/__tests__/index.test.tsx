import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';
import HomeScreen from '../index';
import { AnalysisResultData } from '@/types/AnalysisResultData';

// Mock the useSpeechAnalysis hook
jest.mock('@/hooks/useSpeechAnalysis');

const mockAnalyseSpeech = jest.fn();
const mockUseSpeechAnalysis = require('@/hooks/useSpeechAnalysis').default;

// Mock data for successful analysis
const mockAnalysisResult: AnalysisResultData = {
  isCorrect: false,
  referenceText: 'She sells seashells by the seashore.',
  overallScore: 75,
  potentialIssues: ['Slow rate', 'Imprecise consonants'],
  phonemeErrors: [
    {
      intended: 'sh',
      given: 's',
      position: 5,
    },
  ],
};

// Mock data for successful analysis for no errors
const mockAnalysisNoErrorsResult: AnalysisResultData = {
  isCorrect: true,
  referenceText: 'She sells seashells by the seashore.',
  overallScore: 100,
  potentialIssues: [],
  phonemeErrors: [],
};

const Tab = createBottomTabNavigator();

describe('index', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default mock implementation
    mockUseSpeechAnalysis.mockReturnValue({
      analyseSpeech: mockAnalyseSpeech,
      isLoading: false,
      error: null,
    });
  });

  afterEach(() => {
    jest.clearAllTimers();
  });
  it('renders Analyse Speech button', () => {
    const { getByText } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    expect(getByText(/Analyse Speech/i)).toBeTruthy();
  });

  it('opens modal and shows loading when Analyse Speech is pressed', () => {
    // Mock isLoading to be true for this test
    mockUseSpeechAnalysis.mockReturnValue({
      analyseSpeech: mockAnalyseSpeech,
      isLoading: true,
      error: null,
    });

    const { getByText, queryByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    const button = getByText(/Analyse Speech/i);
    fireEvent.press(button);
    // Modal should be visible and loading should be true
    expect(queryByTestId('analysis-modal')).toBeTruthy();
    expect(queryByTestId('loading-indicator')).toBeTruthy();
  });

  it('shows next step after loading completes', async () => {
    jest.useFakeTimers();
    // Mock successful analysis
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisResult);

    const { getByText, queryByTestId, findByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    const button = getByText(/Analyse Speech/i);
    fireEvent.press(button);

    await findByTestId('analysis-complete');
    const issuesAccordion = await findByTestId('potential-issues-accordion');
    const phenomeErrorsAccordion = await findByTestId('phoneme-errors-accordion');
    const { getByText: getByTextWithinPhoneme } = within(phenomeErrorsAccordion);
    const { getByText: getByTextWithinIssues } = within(issuesAccordion);

    expect(queryByTestId('analysis-complete')).toBeTruthy();
    expect(queryByTestId('potential-issues-accordion')).toBeTruthy();
    expect(queryByTestId('phoneme-errors-accordion')).toBeTruthy();

    expect(getByTextWithinPhoneme('• "s" instead of "sh"')).toBeTruthy();
    expect(getByTextWithinIssues('• Slow rate')).toBeTruthy();
    expect(getByTextWithinIssues('• Imprecise consonants')).toBeTruthy();
    
    jest.useRealTimers();
  });

  it('opens exit confirmation dialog when close button is pressed', () => {
    const { getByText, queryByTestId, getByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    const button = getByText(/Analyse Speech/i);
    fireEvent.press(button);
    
    // Modal should be visible
    expect(queryByTestId('analysis-modal')).toBeTruthy();
    
    // Click close button - should open exit confirmation dialog
    const closeButton = getByTestId('close-modal');
    fireEvent.press(closeButton);
    
    // Exit confirmation dialog should appear
    expect(getByText('Are you sure you want to exit?')).toBeTruthy();
    expect(queryByTestId('analysis-modal')).toBeTruthy(); // Modal should still be open
  });

  it('closes modal when exit is confirmed', () => {
    const { getByText, queryByTestId, getByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    const button = getByText(/Analyse Speech/i);
    fireEvent.press(button);
    
    // Click close button to open exit dialog
    const closeButton = getByTestId('close-modal');
    fireEvent.press(closeButton);
    
    // Confirm exit
    const confirmButton = getByText('Confirm');
    fireEvent.press(confirmButton);
    
    // Modal should now be closed
    expect(queryByTestId('analysis-modal')).toBeNull();
  });

  it('shows the no error modal when analysis result has no errors', async () => {
    // Mock analyseSpeech to resolve with the no errors result
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisNoErrorsResult);

    const { getByText, queryByTestId, findByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    const button = getByText(/Analyse Speech/i);
    fireEvent.press(button);

    // Wait for the modal to show the analysis complete state
    const analysisComplete = await findByTestId('analysis-complete');
    expect(analysisComplete).toBeTruthy();

    // Should show the "Well Done!" message and perfect score modal
    expect(getByText(/Well Done!/i)).toBeTruthy();
    expect(getByText(/You pronounced that perfectly/i)).toBeTruthy();

    // Should show the reference text in quotes
    expect(getByText(/"She sells seashells by the seashore."/)).toBeTruthy();

    // Should NOT show the issues or phoneme accordions
    expect(queryByTestId('potential-issues-accordion')).toBeNull();
    expect(queryByTestId('phoneme-errors-accordion')).toBeNull();

    // Should show the Next Prompt button
    expect(getByText(/Next Prompt/)).toBeTruthy();
  });
});
