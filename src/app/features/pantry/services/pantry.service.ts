import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Ingredient, PantryItem, PantryItemRequest } from '../models/pantry.model';

@Injectable({ providedIn: 'root' })
export class PantryService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/pantry`;

  getMine(): Observable<PantryItem[]> {
    return this.http.get<PantryItem[]>(this.url);
  }

  add(request: PantryItemRequest): Observable<PantryItem> {
    return this.http.post<PantryItem>(this.url, request);
  }

  update(id: number, request: PantryItemRequest): Observable<PantryItem> {
    return this.http.put<PantryItem>(`${this.url}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  /** Predefined ingredients whose name contains the given text. */
  searchIngredients(name: string): Observable<Ingredient[]> {
    const params = new HttpParams().set('name', name);
    return this.http.get<Ingredient[]>(`${environment.apiUrl}/ingredients`, { params });
  }
}