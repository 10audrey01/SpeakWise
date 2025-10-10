/**
 * Group of prompts presented under a single category name.
 * - `name` is a user-visible category title (e.g., "Greetings").
 * - `prompts` are short phrases/sentences for pronunciation practice.
 */
export type PromptGroup = {
  name: string;
  prompts: string[];
};

/**
 * Firestore containing all prompt groups.
 */
export type AllCategoriesData = {
  groups: PromptGroup[];
};