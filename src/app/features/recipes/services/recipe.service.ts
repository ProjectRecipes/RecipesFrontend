import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Ingredient } from '../../pantry/models/pantry.model';
import { CreateRecipeRequest, CreatedRecipe } from '../models/create-recipe.model';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  create(request: CreateRecipeRequest): Observable<CreatedRecipe> {
    return this.http.post<CreatedRecipe>(`${this.apiUrl}/recipes`, request);
  }

  /** Predefined ingredients whose name contains the given text. */
  searchIngredients(name: string): Observable<Ingredient[]> {
    const params = new HttpParams().set('name', name);
    return this.http.get<Ingredient[]>(`${this.apiUrl}/ingredients`, { params });
  }
}
