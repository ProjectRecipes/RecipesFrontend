import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { AdminUser } from '../models/admin-user.model';

@Injectable({ providedIn: 'root' })
export class AdminUserService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/admin/users`;

  getAll(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(this.url);
  }

  grantAdminRole(id: number): Observable<AdminUser> {
    return this.http.put<AdminUser>(`${this.url}/${id}/admin-role`, null);
  }
}