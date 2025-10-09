import { AnalysisError, GraphemeAlignment } from '@/types/AnalysisResultData';
import React from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';

/**
 * Props for {@link HighlightedText}.
 *
 * @property text The reference text to render and highlight.
 * @property errors Array of error objects keyed by phoneme index.
 * @property graphemeAlignment Alignment spans mapping character ranges to phoneme indices.
 * @property className Optional className forwarded to the root Text.
 * @property style Optional style for the root Text.
 * @property errorStyle Optional style applied to error-highlighted spans.
 * @property givenStyle Optional style applied when rendering the observed (spoken) text.
 * @property mode Whether to highlight target text (default) or show the spoken/observed text.
 */
type Props = {
  readonly text: string;
  readonly errors: AnalysisError[];
  readonly graphemeAlignment: GraphemeAlignment[];
  readonly className?: string;
  readonly style?: StyleProp<TextStyle>;
  readonly errorStyle?: StyleProp<TextStyle>;
  readonly givenStyle?: StyleProp<TextStyle>;
  readonly mode?: 'target' | 'spoken';
};

/**
 * Highlight the reference text with errors by changing the colour of the characters
 * representing incorrect phonemes, based on provided alignment and error ranges.
 *
 * Rendering rules:
 * - For aligned spans with an error: render in red (target mode) or show `observed` (spoken mode)
 * - For aligned spans without an error: render normally
 * - For characters outside any alignment (e.g., spaces/punctuation): render as it is
 */
export const HighlightedText: React.FC<Props> = ({
  text,
  errors,
  graphemeAlignment,
  className,
  style,
  errorStyle,
  givenStyle,
  mode = 'target',
}) => {
  const errorMap = React.useMemo(() => {
    const m = new Map<number, AnalysisError>();
    for (const e of errors) {
      m.set(e.phonemeIndex, e);
    }
    return m;
  }, [errors]);

  // Create lookup of start positions
  const startMap = React.useMemo(() => {
    const m = new Map<number, GraphemeAlignment>();
    for (const a of graphemeAlignment) {
      m.set(a.charRange[0], a);
    }
    return m;
  }, [graphemeAlignment]);

  const elems: React.ReactNode[] = [];
  let i = 0;

  while (i < text.length) {
    const span = startMap.get(i);

    if (span) {
      const [start, end] = span.charRange;
      const err = errorMap.get(span.phonemeIndex);

      if (err) {
        if (mode === 'spoken') {
          // Show what the speaker actually said
          elems.push(
            <Text key={`${i}-given`} style={[{ color: '#3b82f6' }, givenStyle]}>
              {err.observed}
            </Text>,
          );
        } else {
          // Highlight the intended characters in red
          elems.push(
            <Text key={`${i}-target`} style={[{ color: '#ef4444' }, errorStyle]}>
              {text.slice(start, end + 1)}
            </Text>,
          );
        }
      } else {
        // Correct phoneme span: render normally
        elems.push(<Text key={`${i}-ok`}>{text.slice(start, end + 1)}</Text>);
      }

      i = end + 1;
    } else {
      // Not part of any alignment (spaces, punctuation, etc.)
      elems.push(<Text key={i}>{text[i]}</Text>);
      i++;
    }
  }

  return (
    <Text className={className} style={style}>
      {elems}
    </Text>
  );
};
