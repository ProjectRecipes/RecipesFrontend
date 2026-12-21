import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Report, ReportStatus } from '../../../core/models/report.model';
import { ReportDecision, ReportDetails } from '../models/admin-report.model';

/** Backend API for reviewing reports of inappropriate content (US-9.1). */
@Injectable({ providedIn: 'root' })
export class ReportAdminService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/admin/reports`;

  /** Empty list = all reports. */
  getAll(statuses: ReportStatus[]): Observable<Report[]> {
    let params = new HttpParams();
    statuses.forEach((status) => (params = params.append('status', status)));
    return this.http.get<Report[]>(this.url, { params });
  }

  getDetails(id: number): Observable<ReportDetails> {
    return this.http.get<ReportDetails>(`${this.url}/${id}`);
  }

  decide(id: number, decision: ReportDecision): Observable<Report> {
    return decision.type === 'accept'
      ? this.http.put<Report>(`${this.url}/${id}/accept`, { removeContent: decision.removeContent })
      : this.http.put<Report>(`${this.url}/${id}/reject`, { rejectionReason: decision.rejectionReason });
  }
}
