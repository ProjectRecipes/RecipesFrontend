import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { CatalogItem, CatalogType } from '../models/catalog-item.model';

/** Backend API for recipe types, ingredient categories and allergens (US-3.2). */
@Injectable({
  providedIn: 'root',
})
export class CatalogService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getAll(type: CatalogType): Observable<CatalogItem[]> {
    return this.http.get<CatalogItem[]>(`${this.apiUrl}/lookups/${type}`);
  }

  create(type: CatalogType, name: string): Observable<CatalogItem> {
    return this.http.post<CatalogItem>(`${this.apiUrl}/admin/lookups/${type}`, { name });
  }

  update(type: CatalogType, item: CatalogItem): Observable<CatalogItem> {
    return this.http.put<CatalogItem>(`${this.apiUrl}/admin/lookups/${type}/${item.id}`, {
      name: item.name,
    });
  }

  delete(type: CatalogType, id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/lookups/${type}/${id}`);
  }
}
