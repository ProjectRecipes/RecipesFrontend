import { FormControl, FormGroup } from '@angular/forms';

/** Preparation types of recipe steps; the values match the backend enum. */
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

export const PREPARATION_TYPES: { value: PreparationType; label: string }[] = [
  { value: 'BOILING', label: 'Boiling' },
  { value: 'BAKING', label: 'Baking' },
  { value: 'FRYING', label: 'Frying' },
  { value: 'STEWING', label: 'Stewing' },
  { value: 'GRILLING', label: 'Grilling' },
  { value: 'BREADING', label: 'Breading' },
  { value: 'STEAMING', label: 'Steaming' },
  { value: 'NO_COOKING', label: 'No cooking' },
  { value: 'OTHER', label: 'Other' },
];

export type TimeUnit = 'minutes' | 'hours';

/** Filters as the backend expects them (preparation time in minutes). */
export interface RecipeFilters {
  dishTypeIds: number[];
  mealTypeIds: number[];
  dietTypeIds: number[];
  preparationTypes: PreparationType[];
  excludedAllergenIds: number[];
  minPrepTime: number | null;
  maxPrepTime: number | null;
}

/** The filter part of the search form. */
export type FilterForm = FormGroup<{
  dishTypeIds: FormControl<number[]>;
  mealTypeIds: FormControl<number[]>;
  dietTypeIds: FormControl<number[]>;
  preparationTypes: FormControl<PreparationType[]>;
  excludedAllergenIds: FormControl<number[]>;
  minTime: FormControl<number | null>;
  minUnit: FormControl<TimeUnit>;
  maxTime: FormControl<number | null>;
  maxUnit: FormControl<TimeUnit>;
}>;

export function createFilterForm(): FilterForm {
  return new FormGroup({
    dishTypeIds: new FormControl<number[]>([], { nonNullable: true }),
    mealTypeIds: new FormControl<number[]>([], { nonNullable: true }),
    dietTypeIds: new FormControl<number[]>([], { nonNullable: true }),
    preparationTypes: new FormControl<PreparationType[]>([], { nonNullable: true }),
    excludedAllergenIds: new FormControl<number[]>([], { nonNullable: true }),
    minTime: new FormControl<number | null>(null),
    minUnit: new FormControl<TimeUnit>('minutes', { nonNullable: true }),
    maxTime: new FormControl<number | null>(null),
    maxUnit: new FormControl<TimeUnit>('minutes', { nonNullable: true }),
  });
}

/** Reads the filter form and converts the preparation time to minutes. */
export function toRecipeFilters(form: FilterForm): RecipeFilters {
  const value = form.getRawValue();
  return {
    dishTypeIds: value.dishTypeIds,
    mealTypeIds: value.mealTypeIds,
    dietTypeIds: value.dietTypeIds,
    preparationTypes: value.preparationTypes,
    excludedAllergenIds: value.excludedAllergenIds,
    minPrepTime: toMinutes(value.minTime, value.minUnit),
    maxPrepTime: toMinutes(value.maxTime, value.maxUnit),
  };
}

function toMinutes(time: number | null, unit: TimeUnit): number | null {
  if (time === null) {
    return null;
  }
  return unit === 'hours' ? Math.round(time * 60) : time;
}