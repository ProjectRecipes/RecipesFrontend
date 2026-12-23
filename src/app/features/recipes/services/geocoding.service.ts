import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { Coordinates } from '../models/create-recipe.model';

interface NominatimPlace {
  lat: string;
  lon: string;
}

@Injectable({ providedIn: 'root' })
export class GeocodingService {
  private readonly http = inject(HttpClient);
  private readonly url = 'https://nominatim.openstreetmap.org/search';

  /** Returns null when the place is not found. */
  find(place: string): Observable<Coordinates | null> {
    const params = new HttpParams().set('q', place).set('format', 'jsonv2').set('limit', 1);
    return this.http
      .get<NominatimPlace[]>(this.url, { params })
      .pipe(
        map(([found]) =>
          found ? { latitude: Number(found.lat), longitude: Number(found.lon) } : null,
        ),
      );
  }
}
