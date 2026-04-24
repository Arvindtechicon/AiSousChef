export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: string[];
  missingIngredients: string[];
  instructions: string[];
  cookingTime: string;
  youtubeVideoId?: string;
  fallbackYoutubeVideoIds?: string[];
  isFavorite?: boolean;
}

export interface Ingredient {
  name: string;
  category: string;
}

export type Preference = 'veg' | 'non-veg';
