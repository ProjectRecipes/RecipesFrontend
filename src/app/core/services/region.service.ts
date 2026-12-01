import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Region } from '../models/region.model';

/** Regions from the backend. Loaded once and then reused. */
@Injectable({ providedIn: 'root' })
export class RegionService {
  private readonly http = inject(HttpClient);

  private readonly regions$ = this.http
    .get<Region[]>(`${environment.apiUrl}/regions`)
    .pipe(shareReplay({ bufferSize: 1, refCount: false }));

  getRegions(): Observable<Region[]> {
    return this.regions$;
  }
}