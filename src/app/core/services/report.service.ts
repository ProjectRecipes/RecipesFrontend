import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { NewReport, Report } from '../models/report.model';

/** Reporting inappropriate content (US-9). */
@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/reports`;

  create(report: NewReport): Observable<Report> {
    return this.http.post<Report>(this.url, report);
  }

  getMine(): Observable<Report[]> {
    return this.http.get<Report[]>(`${this.url}/me`);
  }

  withdraw(id: number): Observable<Report> {
    return this.http.put<Report>(`${this.url}/${id}/withdraw`, {});
  }
}
