import { Measurement } from '../../pantry/models/pantry.model';

export interface RecipeIngredientRequest {
  ingredientId: number;
  quantity: number | null;
  unit: Measurement | null;
}

export interface CreateRecipeRequest {
  title: string;
  mealTypeId: number;
  dishTypeId: number;
  dietTypeIds: number[];
  servings: number;
  prepTimeMinutes: number;
  story: string | null;
  ingredients: RecipeIngredientRequest[];
}

export interface CreatedRecipe {
  id: number;
  title: string;
}
