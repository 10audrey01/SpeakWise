// This test suite validates the HighlightedText component's behavior.
// It checks rendering of plain text, highlighting in "target" mode,
// replacement behavior in "spoken" mode, and graceful handling with no transcription.
import { AnalysisError, GraphemeAlignment } from '@/types/AnalysisResultData';
import { render } from '@testing-library/react-native';
import React from 'react';
import { HighlightedText } from '../HighlightedText';

describe('HighlightedText', () => {
  const text = 'The quick fox';

  // Minimal grapheme alignment fixture:
  // - covers a single phoneme alignment for the letter "q" in "quick"
  // - used by tests that simulate phoneme-level mismatches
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
    // Ensure the component renders the full text when there are no errors
    const { getByText } = render(<HighlightedText text={text} errors={[]} graphemeAlignment={[]} />);
    expect(getByText('The quick fox')).toBeTruthy();
  });

  it('highlights incorrect phoneme in target mode', () => {
    // Simulate a phoneme mispronunciation error and assert
    // that the target characters are highlighted in red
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
    const highlighted = getByText(/q/i);
    expect(highlighted.props.style).toEqual(expect.arrayContaining([expect.objectContaining({ color: '#ef4444' })]));
  });

  it('shows the given phoneme in spoken mode', () => {
    // In spoken mode, the component should render the observed/given phoneme (e.g., "g")
    // with a style indicating it came from the spoken input.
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
    // Ensure no errors and no alignment still render the original text intact
    const { getByText } = render(<HighlightedText text={text} errors={[]} graphemeAlignment={[]} />);
    expect(getByText('The quick fox')).toBeTruthy();
  });
});
