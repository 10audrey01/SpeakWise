/*
  Test file: CustomCard and CustomCardText
  Purpose: Verify that the CustomCard wrapper and the CustomCardText helper render
  children, apply styling props, and forward text-related props correctly.
*/

import { render } from '@testing-library/react-native';
import { CustomCard, CustomCardText } from '../CustomCard';

describe('Custom Card Component', () => {
  const defaultProps = {
    title: 'Test Card',
    children: <CustomCardText text="Card Content" />,
  };

  it('renders correctly with default props', () => {
    // Ensure title and children content are present
    const { getByText } = render(<CustomCard {...defaultProps} />);
    expect(getByText('Test Card')).toBeTruthy();
    expect(getByText('Card Content')).toBeTruthy();
  });

});

// Tests for the text helper
describe('CustomCardText Component', () => {
  it('renders text correctly', () => {
    // Basic rendering of supplied text prop
    const { getByText } = render(<CustomCardText text="Test text content" />);
    expect(getByText('Test text content')).toBeTruthy();
  });

  it('applies custom style prop correctly', () => {
    // When style/className is provided it should appear on the text element
    const customStyle = 'text-red-500';
    const { getByText } = render(
      <CustomCardText text="Styled text" style={customStyle} />
    );
    const textElement = getByText('Styled text');
    expect(textElement.props.className).toContain(customStyle);
  });

  it('applies numberOfLines prop correctly', () => {
    // Ensure numberOfLines is forwarded to the native Text
    const { getByText } = render(
      <CustomCardText text="Long text content" numberOfLines={2} />
    );
    const textElement = getByText('Long text content');
    expect(textElement.props.numberOfLines).toBe(2);
  });

  it('applies adjustsFontSizeToFit prop correctly', () => {
    // Ensure font size fitting flag is applied
    const { getByText } = render(
      <CustomCardText text="Adjustable text" adjustsFontSizeToFit={true} />
    );
    const textElement = getByText('Adjustable text');
    expect(textElement.props.adjustsFontSizeToFit).toBe(true);
  });

  it('renders with all props combined', () => {
    // Verify combined props do not interfere with each other
    const { getByText } = render(
      <CustomCardText 
        text="Complex text" 
        style="font-bold text-blue-500"
        numberOfLines={3}
        adjustsFontSizeToFit={true}
      />
    );
    const textElement = getByText('Complex text');
    
    expect(textElement.props.className).toContain('font-bold text-blue-500');
    expect(textElement.props.numberOfLines).toBe(3);
    expect(textElement.props.adjustsFontSizeToFit).toBe(true);
  });

});
