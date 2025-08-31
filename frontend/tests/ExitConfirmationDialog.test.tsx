import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import ExitConfirmationDialog from '../components/ExitConfirmationDialog';

describe('ExitConfirmationDialog', () => {
  const mockOnClose = jest.fn();
  const mockOnConfirm = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders dialog when isOpen is true', () => {
    const { getByText } = render(
      <ExitConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
      />
    );

    expect(getByText('Are you sure you want to exit?')).toBeTruthy();
    expect(getByText('If you exit now, you might miss feedback from the remaining prompts. Do you still want to leave?')).toBeTruthy();
    expect(getByText('Cancel')).toBeTruthy();
    expect(getByText('Confirm')).toBeTruthy();
  });

  it('does not render dialog when isOpen is false', () => {
    const { queryByText } = render(
      <ExitConfirmationDialog
        isOpen={false}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
      />
    );

    expect(queryByText('Are you sure you want to exit?')).toBeNull();
  });

  it('calls onClose when Cancel button is pressed', () => {
    const { getByText } = render(
      <ExitConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
      />
    );

    const cancelButton = getByText('Cancel');
    fireEvent.press(cancelButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
    expect(mockOnConfirm).not.toHaveBeenCalled();
  });

  it('calls onConfirm when Confirm button is pressed', () => {
    const { getByText } = render(
      <ExitConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
      />
    );

    const confirmButton = getByText('Confirm');
    fireEvent.press(confirmButton);

    expect(mockOnConfirm).toHaveBeenCalledTimes(1);
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('calls onClose when close button (X) is pressed', () => {
    const { getByTestId } = render(
      <ExitConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
      />
    );

    // The close button has a specific testID
    const closeButton = getByTestId('close-dialog-button');
    fireEvent.press(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
    expect(mockOnConfirm).not.toHaveBeenCalled();
  });

  it('handles modal onRequestClose correctly', () => {
    const { getByTestId } = render(
      <ExitConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
      />
    );

    // Simulate Android back button or swipe gesture
    const modal = getByTestId('exit-confirmation-modal');
    fireEvent(modal, 'requestClose');

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
