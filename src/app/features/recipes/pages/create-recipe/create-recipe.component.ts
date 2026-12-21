import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import {
  Observable,
  debounceTime,
  distinctUntilChanged,
  filter,
  forkJoin,
  map,
  shareReplay,
  switchMap,
} from 'rxjs';

import { LookupItem } from '../../../../core/models/recipe.model';
import { LookupService } from '../../../../core/services/lookup.service';
import { apiErrorMessage } from '../../../../core/utils/api-error';
import {
  Ingredient,
  MEASUREMENTS,
  Measurement,
  unitLabel,
} from '../../../pantry/models/pantry.model';
import { CreateRecipeRequest } from '../../models/create-recipe.model';
import { RecipeService } from '../../services/recipe.service';

type IngredientRow = FormGroup<{
  ingredient: FormControl<Ingredient>;
  quantity: FormControl<number | null>;
  unit: FormControl<Measurement | null>;
}>;

interface Lookups {
  mealTypes: LookupItem[];
  dishTypes: LookupItem[];
  dietTypes: LookupItem[];
}

function atLeastOne(control: AbstractControl): ValidationErrors | null {
  return (control as FormArray).length > 0 ? null : { empty: true };
}

@Component({
  selector: 'app-create-recipe',
  standalone: false,
  templateUrl: './create-recipe.component.html',
  styleUrl: './create-recipe.component.scss',
})
export class CreateRecipe {
  private readonly fb = inject(FormBuilder);
  private readonly lookupService = inject(LookupService);
  private readonly recipeService = inject(RecipeService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly measurements = MEASUREMENTS;
  readonly unitLabel = unitLabel;

  saving = false;
  errorMessage: string | null = null;

  readonly lookups$: Observable<Lookups> = forkJoin({
    mealTypes: this.lookupService.getAll('meal-types'),
    dishTypes: this.lookupService.getAll('dish-types'),
    dietTypes: this.lookupService.getAll('diet-types'),
  }).pipe(shareReplay(1));

  readonly basicInfo = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(150)]],
    mealTypeId: [null as number | null, Validators.required],
    dishTypeId: [null as number | null, Validators.required],
    dietTypeIds: [[] as number[]],
    servings: [4 as number | null, [Validators.required, Validators.min(1), Validators.max(100)]],
    prepTimeMinutes: [null as number | null, [Validators.required, Validators.min(1)]],
    story: ['', Validators.maxLength(5000)],
  });

  readonly ingredients = new FormArray<IngredientRow>([], atLeastOne);

  readonly ingredientSearch = new FormControl<Ingredient | string>('', { nonNullable: true });

  readonly ingredientOptions$: Observable<Ingredient[]> = this.ingredientSearch.valueChanges.pipe(
    filter((value): value is string => typeof value === 'string'),
    map((value) => value.trim()),
    debounceTime(250),
    distinctUntilChanged(),
    switchMap((name) => this.recipeService.searchIngredients(name)),
    map((options) => options.filter((option) => !this.isAdded(option.id))),
  );

  displayIngredient(ingredient: Ingredient | string | null): string {
    return typeof ingredient === 'string' ? ingredient : (ingredient?.name ?? '');
  }

  addIngredient(event: MatAutocompleteSelectedEvent): void {
    const ingredient = event.option.value as Ingredient;
    if (!this.isAdded(ingredient.id)) {
      this.ingredients.push(this.createIngredientRow(ingredient));
    }
    this.ingredientSearch.setValue('');
  }

  removeIngredient(index: number): void {
    this.ingredients.removeAt(index);
  }

  lookupName(items: LookupItem[], id: number | null | undefined): string {
    return items.find((item) => item.id === id)?.name ?? '';
  }

  dietNames(items: LookupItem[]): string {
    const ids = this.basicInfo.controls.dietTypeIds.value ?? [];
    return items
      .filter((item) => ids.includes(item.id))
      .map((item) => item.name)
      .join(', ');
  }

  submit(): void {
    if (this.basicInfo.invalid || this.ingredients.invalid || this.saving) {
      this.basicInfo.markAllAsTouched();
      this.ingredients.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.errorMessage = null;

    this.recipeService.create(this.buildRequest()).subscribe({
      next: (recipe) => {
        this.snackBar.open(`"${recipe.title}" has been published.`, 'OK', { duration: 3000 });
        this.router.navigate(['/profile']);
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = apiErrorMessage(error, 'The recipe could not be saved.');
      },
    });
  }

  private createIngredientRow(ingredient: Ingredient): IngredientRow {
    return new FormGroup({
      ingredient: new FormControl(ingredient, { nonNullable: true }),
      quantity: new FormControl<number | null>(null, Validators.min(0.01)),
      unit: new FormControl<Measurement | null>(ingredient.unit),
    });
  }

  private isAdded(ingredientId: number): boolean {
    return this.ingredients.controls.some(
      (row) => row.controls.ingredient.value.id === ingredientId,
    );
  }

  private buildRequest(): CreateRecipeRequest {
    const info = this.basicInfo.getRawValue();
    return {
      title: info.title!.trim(),
      mealTypeId: info.mealTypeId!,
      dishTypeId: info.dishTypeId!,
      dietTypeIds: info.dietTypeIds ?? [],
      servings: info.servings!,
      prepTimeMinutes: info.prepTimeMinutes!,
      story: info.story?.trim() || null,
      ingredients: this.ingredients.getRawValue().map((row) => ({
        ingredientId: row.ingredient.id,
        quantity: row.quantity,
        unit: row.quantity ? row.unit : null,
      })),
    };
  }
}
