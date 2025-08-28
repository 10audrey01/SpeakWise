import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { ReactNode } from 'react';
import { Text } from 'react-native';
import CustomAccordion from '@/components/CustomAccordion';
import { fireEvent, render, screen, act } from '@testing-library/react-native';

// Mock Animated to prevent async updates
// This was written with Copilot to prevent console errors due to GlueStack using Animated(View).
// I.e "When testing, code that causes React state updates should be wrapped into act(...):"
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');

  RN.Animated.timing = jest.fn(() => ({
    start: jest.fn((callback) => {
      if (callback) callback({ finished: true });
    }),
  }));

  RN.Animated.spring = jest.fn(() => ({
    start: jest.fn((callback) => {
      if (callback) callback({ finished: true });
    }),
  }));

  return RN;
});

// Wrapper component to provide necessary context for Gluestack UI components
const TestWrapper = ({ children }: { children: ReactNode }) => {
  return <GluestackUIProvider>{children}</GluestackUIProvider>;
};

describe('Accordion Component', () => {
  const defaultProps = {
    title: 'Test Accordion',
    children: <Text>Accordion Content</Text>,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with default props', () => {
    // ARRANGE
    const { getByText } = render(
      <TestWrapper>
        <CustomAccordion {...defaultProps} />
      </TestWrapper>,
    );

    const button = screen.getByRole('button');

    // ASSERT
    expect(getByText('Test Accordion')).toBeTruthy();
    expect(getByText('Accordion Content')).toBeTruthy(); // This always appears in the dom, its opacity is just set to 0.
    expect(button.props.accessibilityState).toMatchObject({ expanded: false });
  });

  it('expands when clicked', async () => {
    // ARRANGE
    const { getByText } = render(
      <TestWrapper>
        <CustomAccordion {...defaultProps} />
      </TestWrapper>,
    );

    // ACT
    const button = screen.getByRole('button');
    await act(async () => {
      fireEvent.press(button);
    });

    // ASSERT
    expect(getByText('Test Accordion')).toBeTruthy();
    expect(getByText('Accordion Content')).toBeTruthy();
    expect(button.props.accessibilityState).toMatchObject({ expanded: true });
  });
});
