// __tests__/HighlightedText.test.tsx
import { PhonemeError } from '@/types/AnalysisResultData';
import { render } from '@testing-library/react-native';
import React from 'react';
import { HighlightedText } from '../HighlightedText';

describe('HighlightedText', () => {
  const text = 'The quick fox';
  const phonemes = ['th_v', 'e', 'k', 'w', 'i', 'k', 'f', 'o', 'k', 's']; // simple alignment

  it('renders the plain text without errors', () => {
    const { getByText } = render(<HighlightedText text={text} phonemeTranscription={phonemes} />);

    expect(getByText('The quick fox')).toBeTruthy();
  });

  it('highlights incorrect phoneme in target mode', () => {
    const errors: PhonemeError[] = [
      { position: 3, intended: 'k', given: 'g' }, // phoneme at index 3 should map to "q"
    ];

    const { getByText } = render(
      <HighlightedText text={text} phonemeTranscription={phonemes} errors={errors} mode="target" />,
    );

    // target mode highlights characters in red
    const highlighted = getByText(/q/i);
    expect(highlighted.props.style).toEqual(expect.arrayContaining([expect.objectContaining({ color: '#ef4444' })]));
  });

  it('shows the given phoneme in spoken mode', () => {
    const errors: PhonemeError[] = [{ position: 3, intended: 'k', given: 'g' }];

    const { getByText } = render(
      <HighlightedText text={text} phonemeTranscription={phonemes} errors={errors} mode="spoken" />,
    );

    // spoken mode should replace with the given phoneme "g"
    const given = getByText('g');
    expect(given.props.style).toEqual(expect.arrayContaining([expect.objectContaining({ color: '#3b82f6' })]));
  });

  it('handles no phoneme transcription gracefully', () => {
    const { getByText } = render(<HighlightedText text={text} />);
    expect(getByText('The quick fox')).toBeTruthy();
  });
});
