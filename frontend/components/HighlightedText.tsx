import { AnalysisError, GraphemeAlignment } from '@/types/AnalysisResultData';
import React from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';

type Props = {
  text: string;
  errors: AnalysisError[];
  graphemeAlignment: GraphemeAlignment[];
  className?: string;
  style?: StyleProp<TextStyle>;
  errorStyle?: StyleProp<TextStyle>;
  givenStyle?: StyleProp<TextStyle>;
  mode?: 'target' | 'spoken';
};

/**
 * Highlight the reference text with errors by changing colour of the characters
 * representing the incorrect phonemes, based on provided alignment and error ranges.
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
  // Create lookup by phonemeIndex (fast access to error info)
  const errorMap = React.useMemo(() => {
    const m = new Map<number, AnalysisError>();
    for (const e of errors) {
      m.set(e.phonemeIndex, e);
    }
    return m;
  }, [errors]);

  // Create lookup of start positions -> alignment entries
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
