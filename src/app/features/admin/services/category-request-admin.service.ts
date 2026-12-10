import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  CategoryRequest,
  CategoryRequestDecision,
  CategoryRequestStatus,
  DecisionType,
} from '../models/category-request.model';

const DECISION_PATHS: Record<DecisionType, string> = {
  accept: 'accept',
  reject: 'reject',
  alternative: 'suggest-alternative',
};

/** Backend API for reviewing ingredient category requests (US-3.3). */
@Injectable({ providedIn: 'root' })
export class CategoryRequestAdminService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/admin/category-proposals`;

  getAll(status?: CategoryRequestStatus): Observable<CategoryRequest[]> {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.http.get<CategoryRequest[]>(this.url, { params });
  }

  decide(id: number, type: DecisionType, decision: CategoryRequestDecision): Observable<CategoryRequest> {
    return this.http.put<CategoryRequest>(`${this.url}/${id}/${DECISION_PATHS[type]}`, decision);
  }
}
