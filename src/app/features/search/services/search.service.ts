import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Page } from '../../../core/models/page.model';
import { RecipeSummary } from '../../../core/models/recipe.model';
import { RecipeFilters } from '../models/recipe-filters.model';

/** What the user searches for and which page of results they want. */
export interface RecipeSearchParams {
  name: string;
  filters: RecipeFilters;
  page: number;
  size: number;
}

/** Recipe search (functionality 6). */
@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/recipes/search`;

  /** One page of recipes whose name contains the text; an empty text returns all recipes. */
  searchRecipes(params: RecipeSearchParams): Observable<Page<RecipeSummary>> {
    const filters = params.filters;
    let httpParams = new HttpParams().set('page', params.page).set('size', params.size);
    if (params.name.trim()) {
      httpParams = httpParams.set('name', params.name.trim());
    }
    // Lists are sent comma-separated, e.g. dishTypeIds=1,5
    const lists: Record<string, (number | string)[]> = {
      dishTypeIds: filters.dishTypeIds,
      mealTypeIds: filters.mealTypeIds,
      dietTypeIds: filters.dietTypeIds,
      preparationTypes: filters.preparationTypes,
      excludedAllergenIds: filters.excludedAllergenIds,
    };
    for (const [key, values] of Object.entries(lists)) {
      if (values.length > 0) {
        httpParams = httpParams.set(key, values.join(','));
      }
    }
    if (filters.minPrepTime !== null) {
      httpParams = httpParams.set('minPrepTime', filters.minPrepTime);
    }
    if (filters.maxPrepTime !== null) {
      httpParams = httpParams.set('maxPrepTime', filters.maxPrepTime);
    }
    return this.http.get<Page<RecipeSummary>>(this.apiUrl, { params: httpParams });
  }
}