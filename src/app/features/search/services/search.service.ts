import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Page } from '../../../core/models/page.model';
import { RecipeSummary } from '../../../core/models/recipe.model';

/** What the user searches for and which page of results they want. */
export interface RecipeSearchParams {
  name: string;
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
    let httpParams = new HttpParams().set('page', params.page).set('size', params.size);
    if (params.name.trim()) {
      httpParams = httpParams.set('name', params.name.trim());
    }
    return this.http.get<Page<RecipeSummary>>(this.apiUrl, { params: httpParams });
  }
}