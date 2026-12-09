import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { CategoryRequest, NewCategoryRequest } from '../models/category-request.model';

@Injectable({ providedIn: 'root' })
export class CategoryRequestService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/category-proposals`;

  create(request: NewCategoryRequest): Observable<CategoryRequest> {
    return this.http.post<CategoryRequest>(this.url, request);
  }

  getMine(): Observable<CategoryRequest[]> {
    return this.http.get<CategoryRequest[]>(`${this.url}/me`);
  }
}
