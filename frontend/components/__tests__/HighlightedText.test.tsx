// __tests__/HighlightedText.test.tsx
import { AnalysisError, GraphemeAlignment } from '@/types/AnalysisResultData';
import { render } from '@testing-library/react-native';
import React from 'react';
import { HighlightedText } from '../HighlightedText';

describe('HighlightedText', () => {
  const text = 'The quick fox';

  // minimal phoneme alignment covering "quick"
  const graphemeAlignment: GraphemeAlignment[] = [
    {
      wordIndex: 1,
      phonemeIndex: 3,
      phoneme: 'k',
      isCorrect: false,
      given: 'g',
      charRange: [4, 5], // "q"
      graphemes: 'q',
    },
  ];

  it('renders the plain text without errors', () => {
    const { getByText } = render(<HighlightedText text={text} errors={[]} graphemeAlignment={[]} />);
    expect(getByText('The quick fox')).toBeTruthy();
  });

  it('highlights incorrect phoneme in target mode', () => {
    const errors: AnalysisError[] = [
      {
        type: 'phoneme_mispronunciation',
        wordIndex: 1,
        phonemeIndex: 3,
        expected: 'k',
        observed: 'g',
        charRange: [4, 5],
      },
    ];

    const { getByText } = render(
      <HighlightedText text={text} graphemeAlignment={graphemeAlignment} errors={errors} mode="target" />,
    );

    // target mode highlights characters in red
    const highlighted = getByText(/q/i);
    expect(highlighted.props.style).toEqual(expect.arrayContaining([expect.objectContaining({ color: '#ef4444' })]));
  });

  it('shows the given phoneme in spoken mode', () => {
    const errors: AnalysisError[] = [
      {
        type: 'phoneme_mispronunciation',
        wordIndex: 1,
        phonemeIndex: 3,
        expected: 'k',
        observed: 'g',
        charRange: [4, 5],
      },
    ];

    const { getByText } = render(
      <HighlightedText text={text} graphemeAlignment={graphemeAlignment} errors={errors} mode="spoken" />,
    );

    // spoken mode should replace with the given phoneme "g"
    const given = getByText('g');
    expect(given.props.style).toEqual(expect.arrayContaining([expect.objectContaining({ color: '#3b82f6' })]));
  });

  it('handles no phoneme transcription gracefully', () => {
    const { getByText } = render(<HighlightedText text={text} errors={[]} graphemeAlignment={[]} />);
    expect(getByText('The quick fox')).toBeTruthy();
  });
});
