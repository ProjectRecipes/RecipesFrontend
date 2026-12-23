import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Ingredient } from '../../pantry/models/pantry.model';
import {
  CreateRecipeRequest,
  RecipeFiles,
  UpdateRecipeRequest,
} from '../models/create-recipe.model';
import { Recipe } from '../models/recipe.model';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly recipesUrl = `${environment.apiUrl}/recipes`;

  getById(id: number): Observable<Recipe> {
    return this.http.get<Recipe>(`${this.recipesUrl}/${id}`);
  }

  create(request: CreateRecipeRequest, files: RecipeFiles): Observable<Recipe> {
    return this.http.post<Recipe>(this.recipesUrl, this.toFormData(request, files));
  }

  /** Only new files are sent; photos that are not in `removeImageIds` stay. */
  update(id: number, request: UpdateRecipeRequest, files: RecipeFiles): Observable<Recipe> {
    return this.http.put<Recipe>(`${this.recipesUrl}/${id}`, this.toFormData(request, files));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.recipesUrl}/${id}`);
  }

  /** Predefined ingredients whose name contains the given text. */
  searchIngredients(name: string): Observable<Ingredient[]> {
    const params = new HttpParams().set('name', name);
    return this.http.get<Ingredient[]>(`${this.apiUrl}/ingredients`, { params });
  }

  /** The recipe data (JSON) and its files are sent in one multipart request. */
  private toFormData(request: CreateRecipeRequest, files: RecipeFiles): FormData {
    const body = new FormData();
    body.append('recipe', new Blob([JSON.stringify(request)], { type: 'application/json' }));
    if (files.mainPhoto) {
      body.append('mainPhoto', files.mainPhoto);
    }
    files.photos.forEach((photo) => body.append('photos', photo));
    if (files.video) {
      body.append('video', files.video);
    }
    return body;
  }
}
