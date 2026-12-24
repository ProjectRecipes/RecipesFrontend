import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import {
  EMPTY,
  Observable,
  catchError,
  debounceTime,
  distinctUntilChanged,
  filter,
  forkJoin,
  map,
  of,
  shareReplay,
  switchMap,
  tap,
} from 'rxjs';

import { LookupItem } from '../../../../core/models/recipe.model';
import { AuthService } from '../../../../core/services/auth.service';
import { LookupService } from '../../../../core/services/lookup.service';
import { apiErrorMessage } from '../../../../core/utils/api-error';
import {
  ConfirmDialog,
  ConfirmDialogData,
} from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import {
  Ingredient,
  MEASUREMENTS,
  Measurement,
  unitLabel,
} from '../../../pantry/models/pantry.model';
import { LocationStatus } from '../../components/media-step/media-step.component';
import {
  Coordinates,
  CreateRecipeRequest,
  RecipeFiles,
  RecipeOrigin,
  UpdateRecipeRequest,
} from '../../models/create-recipe.model';
import { createMediaForm } from '../../models/media-form.model';
import { Recipe, isUploadedVideo } from '../../models/recipe.model';
import { GeocodingService } from '../../services/geocoding.service';
import { RecipeService } from '../../services/recipe.service';

type RowIngredient = Pick<Ingredient, 'id' | 'name'>;

type IngredientRow = FormGroup<{
  ingredient: FormControl<RowIngredient>;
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
  private readonly geocodingService = inject(GeocodingService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly authService = inject(AuthService);

  readonly recipeId = inject(ActivatedRoute).snapshot.paramMap.get('id');
  private recipe: Recipe | null = null;

  readonly measurements = MEASUREMENTS;
  readonly unitLabel = unitLabel;

  saving = false;
  errorMessage: string | null = null;
  loadError: string | null = null;

  readonly lookups$: Observable<Lookups> = forkJoin({
    mealTypes: this.lookupService.getAll('meal-types'),
    dishTypes: this.lookupService.getAll('dish-types'),
    dietTypes: this.lookupService.getAll('diet-types'),
    recipe: this.recipeId ? this.recipeService.getById(Number(this.recipeId)) : of(null),
  }).pipe(
    filter(({ recipe }) => !recipe || this.canEdit(recipe)),
    tap(({ recipe }) => {
      if (recipe) {
        this.fillForm(recipe);
      }
    }),
    catchError((error: HttpErrorResponse) => {
      this.loadError = apiErrorMessage(error, 'The form could not be loaded.');
      return EMPTY;
    }),
    shareReplay(1),
  );

  readonly basicInfo = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(150)]],
    mealTypeId: [null as number | null, Validators.required],
    dishTypeId: [null as number | null, Validators.required],
    dietTypeIds: [[] as number[]],
    servings: [4 as number | null, [Validators.required, Validators.min(1), Validators.max(100)]],
    prepTimeMinutes: [null as number | null, [Validators.required, Validators.min(1)]],
  });

  readonly ingredients = new FormArray<IngredientRow>([], atLeastOne);

  readonly media = createMediaForm();

  locationStatus: LocationStatus = 'none';
  private coordinates: Coordinates | null = null;
  /** The place that `coordinates` belong to. */
  private place = '';

  readonly ingredientSearch = new FormControl<Ingredient | string>('', { nonNullable: true });

  readonly ingredientOptions$: Observable<Ingredient[]> = this.ingredientSearch.valueChanges.pipe(
    filter((value): value is string => typeof value === 'string'),
    map((value) => value.trim()),
    debounceTime(250),
    distinctUntilChanged(),
    switchMap((name) => this.recipeService.searchIngredients(name)),
    map((options) => options.filter((option) => !this.isAdded(option.id))),
  );

  constructor() {
    this.media.valueChanges
      .pipe(
        map(() => this.originText()),
        filter((place) => place !== this.place),
        tap((place) => {
          this.place = place;
          this.coordinates = null;
          this.locationStatus = place ? 'searching' : 'none';
        }),
        debounceTime(1000), // Nominatim allows at most one request per second
        switchMap((place) =>
          place ? this.geocodingService.find(place).pipe(catchError(() => of(null))) : of(null),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((coordinates) => {
        this.coordinates = coordinates;
        if (this.originText()) {
          this.locationStatus = coordinates ? 'found' : 'not-found';
        }
      });
  }

  originText(): string {
    const { city, region, country } = this.media.getRawValue();
    return [city, region, country]
      .map((part) => part.trim())
      .filter((part) => part)
      .join(', ');
  }

  displayIngredient(ingredient: Ingredient | string | null): string {
    return typeof ingredient === 'string' ? ingredient : (ingredient?.name ?? '');
  }

  addIngredient(event: MatAutocompleteSelectedEvent): void {
    const ingredient = event.option.value as Ingredient;
    if (!this.isAdded(ingredient.id)) {
      this.ingredients.push(this.createIngredientRow(ingredient, ingredient.unit));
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
    if (this.saving) {
      return;
    }
    if (this.basicInfo.invalid || this.ingredients.invalid || this.media.invalid) {
      this.basicInfo.markAllAsTouched();
      this.ingredients.markAllAsTouched();
      this.media.markAllAsTouched();
      return;
    }

    const recipe = this.recipe;
    if (!recipe) {
      this.save(this.recipeService.create(this.buildRequest(), this.newFiles()), 'published');
      return;
    }
    this.dialog
      .open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
        data: {
          title: 'Save changes',
          message: `Are you sure you want to change "${recipe.title}"?`,
          confirmText: 'Save',
        },
      })
      .afterClosed()
      .pipe(filter((confirmed) => confirmed === true))
      .subscribe(() =>
        this.save(
          this.recipeService.update(recipe.id, this.buildUpdateRequest(recipe), this.newFiles()),
          'updated',
        ),
      );
  }

  private save(request$: Observable<Recipe>, action: string): void {
    this.saving = true;
    this.errorMessage = null;
    request$.subscribe({
      next: (recipe) => {
        this.snackBar.open(`"${recipe.title}" has been ${action}.`, 'OK', { duration: 3000 });
        this.router.navigate(['/recipes', recipe.id]);
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = apiErrorMessage(error, 'The recipe could not be saved.');
      },
    });
  }

  /** Other users are sent to the recipe page instead of the form. */
  private canEdit(recipe: Recipe): boolean {
    const isAuthor = recipe.author.username === this.authService.getUsername();
    if (!isAuthor) {
      this.router.navigate(['/recipes', recipe.id], { replaceUrl: true });
    }
    return isAuthor;
  }

  private fillForm(recipe: Recipe): void {
    this.recipe = recipe;
    this.basicInfo.setValue({
      title: recipe.title,
      mealTypeId: recipe.mealType.id,
      dishTypeId: recipe.dishType.id,
      dietTypeIds: recipe.dietTypes.map((type) => type.id),
      servings: recipe.servings,
      prepTimeMinutes: recipe.prepTimeMinutes,
    });
    recipe.ingredients.forEach((item) =>
      this.ingredients.push(
        this.createIngredientRow(
          { id: item.ingredientId, name: item.name },
          item.unit,
          item.quantity,
        ),
      ),
    );

    const { videoUrl, origin } = recipe;
    const isFile = videoUrl !== null && isUploadedVideo(videoUrl);
    this.media.setValue(
      {
        mainPhoto: recipe.mainImage,
        photos: recipe.images,
        video: isFile ? { name: 'Current video', url: videoUrl } : null,
        videoUrl: isFile ? '' : (videoUrl ?? ''),
        country: origin?.country ?? '',
        region: origin?.region ?? '',
        city: origin?.city ?? '',
        story: recipe.story ?? '',
      },
      { emitEvent: false },
    );
    this.place = this.originText();
    if (origin?.latitude != null && origin.longitude != null) {
      this.coordinates = { latitude: origin.latitude, longitude: origin.longitude };
    }
    if (this.place) {
      this.locationStatus = this.coordinates ? 'found' : 'not-found';
    }
  }

  private createIngredientRow(
    ingredient: RowIngredient,
    unit: Measurement | null,
    quantity: number | null = null,
  ): IngredientRow {
    return new FormGroup({
      ingredient: new FormControl(ingredient, { nonNullable: true }),
      quantity: new FormControl<number | null>(quantity, Validators.min(0.01)),
      unit: new FormControl<Measurement | null>(unit),
    });
  }

  private isAdded(ingredientId: number): boolean {
    return this.ingredients.controls.some(
      (row) => row.controls.ingredient.value.id === ingredientId,
    );
  }

  private buildRequest(): CreateRecipeRequest {
    const info = this.basicInfo.getRawValue();
    const { story, videoUrl } = this.media.getRawValue();
    return {
      title: info.title!.trim(),
      mealTypeId: info.mealTypeId!,
      dishTypeId: info.dishTypeId!,
      dietTypeIds: info.dietTypeIds ?? [],
      servings: info.servings!,
      prepTimeMinutes: info.prepTimeMinutes!,
      story: story.trim() || null,
      videoUrl: videoUrl.trim() || null,
      origin: this.buildOrigin(),
      ingredients: this.ingredients.getRawValue().map((row) => ({
        ingredientId: row.ingredient.id,
        quantity: row.quantity,
        unit: row.quantity ? row.unit : null,
      })),
    };
  }

  private buildUpdateRequest(recipe: Recipe): UpdateRecipeRequest {
    const { photos, video, videoUrl } = this.media.getRawValue();
    return {
      ...this.buildRequest(),
      steps: recipe.steps.map(({ title, description, preparationType, durationMinutes }) => ({
        title,
        description,
        preparationType,
        durationMinutes,
      })),
      removeImageIds: recipe.images.filter((image) => !photos.includes(image)).map(({ id }) => id),
      removeVideo: recipe.videoUrl !== null && !video && !videoUrl.trim(),
    };
  }

  /** Files chosen in the form, without the ones that are already on the server. */
  private newFiles(): RecipeFiles {
    const { mainPhoto, photos, video } = this.media.getRawValue();
    return {
      mainPhoto: mainPhoto instanceof File ? mainPhoto : null,
      photos: photos.filter((photo) => photo instanceof File),
      video: video instanceof File ? video : null,
    };
  }

  private buildOrigin(): RecipeOrigin | null {
    if (!this.originText()) {
      return null;
    }
    const { country, region, city } = this.media.getRawValue();
    return {
      country: country.trim() || null,
      region: region.trim() || null,
      city: city.trim() || null,
      latitude: this.coordinates?.latitude ?? null,
      longitude: this.coordinates?.longitude ?? null,
    };
  }
}
