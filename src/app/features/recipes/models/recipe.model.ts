import { LookupItem, RecipeAuthor } from '../../../core/models/recipe.model';
import { Measurement } from '../../pantry/models/pantry.model';
import { RecipeOrigin } from './create-recipe.model';

export interface RecipeImage {
  id: number;
  url: string;
}

export interface RecipeIngredient {
  ingredientId: number;
  name: string;
  quantity: number | null;
  unit: Measurement | null;
  brand: string | null;
  textColor: string | null;
}

export type PreparationType =
  | 'BOILING'
  | 'BAKING'
  | 'FRYING'
  | 'STEWING'
  | 'GRILLING'
  | 'BREADING'
  | 'STEAMING'
  | 'NO_COOKING'
  | 'OTHER';

export const PREPARATION_TYPE_LABELS: Record<PreparationType, string> = {
  BOILING: 'Boiling',
  BAKING: 'Baking',
  FRYING: 'Frying',
  STEWING: 'Stewing',
  GRILLING: 'Grilling',
  BREADING: 'Breading',
  STEAMING: 'Steaming',
  NO_COOKING: 'No cooking',
  OTHER: 'Other',
};

export interface RecipeStep {
  stepOrder: number;
  title: string | null;
  description: string;
  preparationType: PreparationType;
  durationMinutes: number | null;
}

export interface Recipe {
  id: number;
  title: string;
  author: RecipeAuthor;
  mealType: LookupItem;
  dishType: LookupItem;
  dietTypes: LookupItem[];
  allergens: LookupItem[];
  servings: number;
  prepTimeMinutes: number;
  story: string | null;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  mainImage: RecipeImage | null;
  images: RecipeImage[];
  videoUrl: string | null;
  origin: RecipeOrigin | null;
  createdAt: string;
}

export function isUploadedVideo(url: string): boolean {
  return url.includes('/uploads/');
}
