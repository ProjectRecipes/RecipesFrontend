import { Measurement } from '../../pantry/models/pantry.model';

export interface RecipeIngredientRequest {
  ingredientId: number;
  quantity: number | null;
  unit: Measurement | null;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface RecipeOrigin {
  country: string | null;
  region: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface CreateRecipeRequest {
  title: string;
  mealTypeId: number;
  dishTypeId: number;
  dietTypeIds: number[];
  servings: number;
  prepTimeMinutes: number;
  story: string | null;
  videoUrl: string | null;
  origin: RecipeOrigin | null;
  ingredients: RecipeIngredientRequest[];
}

export interface RecipeFiles {
  mainPhoto: File;
  photos: File[];
  video: File | null;
}

export interface CreatedRecipe {
  id: number;
  title: string;
}
