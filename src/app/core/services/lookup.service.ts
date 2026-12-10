import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { LookupItem } from '../models/recipe.model';

/** Lists managed by the administrator, as they appear in the URL. */
export type LookupType = 'meal-types' | 'dish-types' | 'diet-types' | 'allergens';

/** Read-only access to the predefined lists (types and allergens), available to everyone. */
@Injectable({ providedIn: 'root' })
export class LookupService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/lookups`;

  getAll(type: LookupType): Observable<LookupItem[]> {
    return this.http.get<LookupItem[]>(`${this.apiUrl}/${type}`);
  }
}