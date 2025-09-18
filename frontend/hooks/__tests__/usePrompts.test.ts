import { renderHook, act } from '@testing-library/react-native';
import usePrompts from '../usePrompts';
import { AllCategoriesData } from '@/types/promptData';

// Mock the entire prompt service module to avoid Firebase imports
jest.mock('@/services/promptService', () => ({
  getAllCategories: jest.fn(),
}));

// Import the mocked service after mocking
import { getAllCategories } from '@/services/promptService';

// Cast to jest.MockedFunction for better type safety
const mockGetAllCategories = getAllCategories as jest.MockedFunction<typeof getAllCategories>;

// Mock data
const mockPromptData: AllCategoriesData = {
  groups: [
    {
      name: 'Greetings',
        prompts: ['Hello', 'Hi there', 'Good morning'],
    },
    {
      name: 'Farewells',
        prompts: ['Goodbye', 'See you later', 'Take care'],
    },
  ],
};


describe('custom usePrompts hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('Successfully fetches prompt categories', async () => {
    mockGetAllCategories.mockResolvedValueOnce(mockPromptData);

    const { result } = renderHook(() => usePrompts());
    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBe(null);
    expect(result.current.promptData).toBe(null);
    
    // Wait for the hook to complete its async operation
    await act(async () => {
      // Wait for next tick to allow useEffect to complete
      await new Promise(resolve => setTimeout(resolve, 0));
    });
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
    expect(result.current.promptData).toEqual(mockPromptData.groups);
  });
  
  it('Handles error during fetch', async () => {
    const errorMessage = 'Failed to fetch prompts';
    mockGetAllCategories.mockRejectedValueOnce(new Error(errorMessage));

    const { result } = renderHook(() => usePrompts());
    
    // Wait for the hook to complete its async operation
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(result.current.promptData).toBe(null);
    expect(result.current.error).toBe(errorMessage);
    expect(result.current.loading).toBe(false);
  });
  
});