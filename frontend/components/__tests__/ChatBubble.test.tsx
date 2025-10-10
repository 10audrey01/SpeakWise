
/*
  Test file: ChatBubble
  Purpose: Validate SVG rendering, bubble colour and style forwarding,
  and that size-matters scaling is applied for maxWidth. SVG is mocked to
  avoid dependency on native svg rendering.
*/
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import ChatBubble from '@/components/ChatBubble';

// Mock react-native-svg
jest.mock('react-native-svg', () => {
  const { View } = require('react-native');
  return {
    Svg: ({ children, ...props }: any) => (
      <View testID="chat-bubble-svg" {...props}>
        {children}
      </View>
    ),
    Polygon: ({ ...props }: any) => <View testID="chat-bubble-polygon" {...props} />,
  };
});

// Mock react-native-size-matters
jest.mock('react-native-size-matters', () => ({
  moderateScale: jest.fn((size: number) => size),
}));

jest.mock('react-native-css-interop', () => ({
  unstable_createElement: jest.fn((Component: any, props: any, ...children: any[]) => ({
    type: Component,
    props: { ...props, children },
  })),
  cssInterop: jest.fn(),
}));

jest.mock('nativewind', () => ({
  styled: jest.fn((Component: any) => Component),
  cssInterop: jest.fn(),
  withExpoSnack: jest.fn((component) => component),
}));

describe('ChatBubble', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with string children', () => {
    // Validate basic rendering with plain text child and mocked svg/polygon
    const { getByText, getByTestId } = render(<ChatBubble>Hello World!</ChatBubble>);

    const messageText = getByText('Hello World!');
    const svg = getByTestId('chat-bubble-svg');
    const polygon = getByTestId('chat-bubble-polygon');

    expect(svg).toBeTruthy();
    expect(polygon).toBeTruthy();
    expect(messageText).toBeTruthy();
  });

  it('renders with JSX children', () => {
    // Accept JSX children and render inner text node correctly
    const customChild = <Text>Custom JSX content</Text>;
    const { getByText, getByTestId } = render(<ChatBubble>{customChild}</ChatBubble>);

    const messageText = getByText('Custom JSX content');
    const svg = getByTestId('chat-bubble-svg');
    const polygon = getByTestId('chat-bubble-polygon');

    expect(messageText).toBeTruthy();
    expect(svg).toBeTruthy();
    expect(polygon).toBeTruthy();
  });

  it('applies custom bubble color', () => {
    // Passing a custom colour should update background + polygon fill/points
    const customColor = '#FF0000';
    const { getByText, getByTestId } = render(<ChatBubble bubbleColour={customColor}>Test</ChatBubble>);

    const messageText = getByText('Test');
    const bubbleContainer = getByTestId('chat-bubble-container');
    const svg = getByTestId('chat-bubble-svg');
    const polygon = getByTestId('chat-bubble-polygon');

    expect(messageText).toBeTruthy();
    expect(bubbleContainer).toHaveStyle({ backgroundColor: customColor });
    expect(svg).toBeTruthy();
    expect(polygon).toBeTruthy();
    expect(svg).toHaveProp('height', '25');
    expect(svg).toHaveProp('width', '25');
    expect(polygon).toHaveProp('fill', customColor);
    expect(polygon).toHaveProp('points', '0,0 25,0 12.5,15');
  });

  it('uses default bubble color when not provided', () => {
    // Default colour path: ensure defaults match design tokens
    const { getByText, getByTestId } = render(<ChatBubble>Test</ChatBubble>);

    const messageText = getByText('Test');
    const bubbleContainer = getByTestId('chat-bubble-container');
    const svg = getByTestId('chat-bubble-svg');
    const polygon = getByTestId('chat-bubble-polygon');

    expect(messageText).toBeTruthy();
    expect(bubbleContainer).toHaveStyle({ backgroundColor: '#FFCC0166' });
    expect(svg).toBeTruthy();
    expect(polygon).toBeTruthy();
    expect(svg).toHaveProp('height', '25');
    expect(svg).toHaveProp('width', '25');
    expect(polygon).toHaveProp('fill', '#FFCC0166');
    expect(polygon).toHaveProp('points', '0,0 25,0 12.5,15');
  });

  it('handles empty string children', () => {
    // Ensure empty string does not break rendering
    const { getByTestId } = render(<ChatBubble>{''}</ChatBubble>);

    const svg = getByTestId('chat-bubble-svg');
    expect(svg).toBeTruthy();
  });

  it('handles null children gracefully', () => {
    // Null children should also be tolerated
    render(<ChatBubble>{null}</ChatBubble>);

    const svg = screen.getByTestId('chat-bubble-svg');
    expect(svg).toBeTruthy();
  });

  it('applies custom styles through style prop', () => {
    // Inline style object must be forwarded to the container
    const customStyle = { width: 500 };
    const { getByText, getByTestId } = render(<ChatBubble style={customStyle}>Test</ChatBubble>);

    const messageText = getByText('Test');
    const bubbleContainer = getByTestId('chat-bubble-container');

    expect(messageText).toBeTruthy();
    expect(bubbleContainer).toHaveStyle({ width: 500 });
  });

  it('calls moderateScale for maxWidth', () => {
    // Ensure sizing util is invoked with supplied maxWidth
    const { moderateScale } = require('react-native-size-matters');

    render(<ChatBubble maxWidth={200}>Test</ChatBubble>);

    expect(moderateScale).toHaveBeenCalledWith(200, 2);
  });

  it('uses default maxWidth when not provided', () => {
    // When no maxWidth is passed, component uses the default constant
    const { moderateScale } = require('react-native-size-matters');

    render(<ChatBubble>Test</ChatBubble>);

    expect(moderateScale).toHaveBeenCalledWith(300, 2);
  });
});
