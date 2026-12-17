/** Units of measurement (same values as the backend enum). */
export type Measurement =
  | 'GRAM'
  | 'KILOGRAM'
  | 'MILLILITER'
  | 'LITER'
  | 'PIECE'
  | 'TABLESPOON'
  | 'TEASPOON'
  | 'CUP'
  | 'PINCH';

export const MEASUREMENTS: { value: Measurement; label: string }[] = [
  { value: 'GRAM', label: 'g' },
  { value: 'KILOGRAM', label: 'kg' },
  { value: 'MILLILITER', label: 'ml' },
  { value: 'LITER', label: 'l' },
  { value: 'PIECE', label: 'pcs' },
  { value: 'TABLESPOON', label: 'tbsp' },
  { value: 'TEASPOON', label: 'tsp' },
  { value: 'CUP', label: 'cup' },
  { value: 'PINCH', label: 'pinch' },
];

/** An ingredient from the predefined list. */
export interface Ingredient {
  id: number;
  name: string;
  category: string;
  unit: Measurement;
  brand: string | null;
}

/** An ingredient the user has. */
export interface PantryItem {
  id: number;
  ingredient: Ingredient;
  brand: string | null;
  quantity: number | null;
  unit: Measurement;
  /** Date in the format yyyy-MM-dd. */
  expiryDate: string | null;
}

/** Data for adding or changing an item. Only the ingredient is required. */
export interface PantryItemRequest {
  ingredientId: number;
  brand: string | null;
  quantity: number | null;
  unit: Measurement | null;
  expiryDate: string | null;
}

export function unitLabel(unit: Measurement): string {
  return MEASUREMENTS.find((m) => m.value === unit)?.label ?? unit;
}