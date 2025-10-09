import { useState, useEffect } from 'react';
import { getAllCategories } from '../services/promptService';
import { PromptGroup } from '../types/promptData';

/**
 * Fetches and manages prompt categories/groups used in the app.
 * - Shapes the response into `PromptGroup[] | null`.
 * - Provides loading, error, and `refetch`.
 *
 * @returns { promptData, loading, error, refetch }
 */
export default function usePrompts() {
  const [promptData, setPromptData] = useState<PromptGroup[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPrompts = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getAllCategories();
      const formattedData = result ? result.groups : null;
      setPromptData(formattedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while fetching prompts');
      setPromptData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrompts();
  }, []);

  const refetch = async () => {
    await fetchPrompts();
  };

  return {
    promptData,
    loading,
    error,
    refetch,
  };
};
