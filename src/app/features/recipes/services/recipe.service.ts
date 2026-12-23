import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Ingredient } from '../../pantry/models/pantry.model';
import { CreateRecipeRequest, CreatedRecipe, RecipeFiles } from '../models/create-recipe.model';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  create(request: CreateRecipeRequest, files: RecipeFiles): Observable<CreatedRecipe> {
    const body = new FormData();
    body.append('recipe', new Blob([JSON.stringify(request)], { type: 'application/json' }));
    body.append('mainPhoto', files.mainPhoto);
    files.photos.forEach((photo) => body.append('photos', photo));
    if (files.video) {
      body.append('video', files.video);
    }
    return this.http.post<CreatedRecipe>(`${this.apiUrl}/recipes`, body);
  }

  searchIngredients(name: string): Observable<Ingredient[]> {
    const params = new HttpParams().set('name', name);
    return this.http.get<Ingredient[]>(`${this.apiUrl}/ingredients`, { params });
  }
}