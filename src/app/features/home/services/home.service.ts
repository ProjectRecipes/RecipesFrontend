import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { RecipeSummary } from '../../../core/models/recipe.model';
import { AuthService } from '../../../core/services/auth.service';

/** A recipe the user can cook, with the ingredients they are missing. */
export interface CookableRecipe extends RecipeSummary {
  missingIngredients: string[];
}

/** Data source for the home page. All recipe lists come from the backend. */
@Injectable({ providedIn: 'root' })
export class HomeService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly apiUrl = `${environment.apiUrl}/recipes`;

  /** Username of the logged-in user, or `null` for a guest. */
  getCurrentUsername(): string | null {
    return this.authService.getUsername();
  }

  /** Popular recipes: highest average rating in the last 30 days (calculated on the backend). */
  getPopularRecipes(): Observable<RecipeSummary[]> {
    return this.http.get<RecipeSummary[]>(`${this.apiUrl}/popular`);
  }

  /** Newest recipes: sorted by creation date, newest first. */
  getNewestRecipes(): Observable<RecipeSummary[]> {
    return this.http.get<RecipeSummary[]>(`${this.apiUrl}/newest`);
  }

  /**
   * Recipes the logged-in user can cook from their ingredients
   * (at most 2 missing, fewest missing first). Empty for a guest,
   * because the backend endpoint requires login.
   */
  getCookableRecipes(): Observable<CookableRecipe[]> {
    if (!this.authService.isLoggedIn()) {
      return of([]);
    }
    return this.http.get<CookableRecipe[]>(`${this.apiUrl}/cookable`);
  }
}