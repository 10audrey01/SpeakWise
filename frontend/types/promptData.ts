export type PromptGroup = {
  name: string;
  prompts: string[];
};

export type AllCategoriesData = {
  groups: PromptGroup[];
};