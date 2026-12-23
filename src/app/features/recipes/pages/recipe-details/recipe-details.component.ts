import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, catchError, map, of, startWith, switchMap } from 'rxjs';

import { AuthService } from '../../../../core/services/auth.service';
import { formatTime } from '../../../../core/utils/format-time';
import { unitLabel } from '../../../pantry/models/pantry.model';
import {
  PREPARATION_TYPE_LABELS,
  Recipe,
  RecipeImage,
  isUploadedVideo,
} from '../../models/recipe.model';
import { DeleteRecipeService } from '../../services/delete-recipe.service';
import { RecipeService } from '../../services/recipe.service';

type RecipeState =
  | { status: 'loading' }
  | { status: 'loaded'; recipe: Recipe; photos: RecipeImage[]; isAuthor: boolean }
  | { status: 'not-found' }
  | { status: 'error' };

@Component({
  selector: 'app-recipe-details',
  standalone: false,
  templateUrl: './recipe-details.component.html',
  styleUrl: './recipe-details.component.scss',
})
export class RecipeDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly recipeService = inject(RecipeService);
  private readonly deleteRecipeService = inject(DeleteRecipeService);

  readonly formatTime = formatTime;
  readonly unitLabel = unitLabel;
  readonly isUploadedVideo = isUploadedVideo;
  readonly preparationTypeLabels = PREPARATION_TYPE_LABELS;

  photoIndex = 0;

  readonly state$: Observable<RecipeState> = this.route.paramMap.pipe(
    switchMap((params) => this.load(Number(params.get('id')))),
  );

  originText(recipe: Recipe): string {
    const { city, region, country } = recipe.origin ?? {};
    return [city, region, country].filter((part) => part).join(', ');
  }

  delete(recipe: Recipe): void {
    this.deleteRecipeService
      .confirmAndDelete(recipe)
      .subscribe(() => this.router.navigate(['/profile']));
  }

  private load(id: number): Observable<RecipeState> {
    this.photoIndex = 0;
    if (!Number.isInteger(id)) {
      return of({ status: 'not-found' });
    }
    return this.recipeService.getById(id).pipe(
      map((recipe): RecipeState => ({
        status: 'loaded',
        recipe,
        photos: recipe.mainImage ? [recipe.mainImage, ...recipe.images] : recipe.images,
        isAuthor: recipe.author.username === this.authService.getUsername(),
      })),
      catchError((error: HttpErrorResponse) =>
        of<RecipeState>({ status: error.status === 404 ? 'not-found' : 'error' }),
      ),
      startWith<RecipeState>({ status: 'loading' }),
    );
  }
}
