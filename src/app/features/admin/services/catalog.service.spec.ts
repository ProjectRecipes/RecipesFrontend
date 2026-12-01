import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { environment } from '../../../../environments/environment';
import { CatalogService } from './catalog.service';

describe('CatalogService', () => {
  let service: CatalogService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CatalogService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should load items of a catalog', () => {
    service.getAll('allergens').subscribe((items) => expect(items.length).toBe(1));
    const req = http.expectOne(`${environment.apiUrl}/lookups/allergens`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, name: 'gluten' }]);
  });

  it('should send create, update and delete to the admin endpoints', () => {
    service.create('allergens', 'sesame').subscribe();
    const create = http.expectOne(`${environment.apiUrl}/admin/lookups/allergens`);
    expect(create.request.method).toBe('POST');
    expect(create.request.body).toEqual({ name: 'sesame' });
    create.flush({ id: 2, name: 'sesame' });

    service.update('allergens', { id: 2, name: 'sesame seeds' }).subscribe();
    const update = http.expectOne(`${environment.apiUrl}/admin/lookups/allergens/2`);
    expect(update.request.method).toBe('PUT');
    update.flush({ id: 2, name: 'sesame seeds' });

    service.delete('allergens', 2).subscribe();
    const remove = http.expectOne(`${environment.apiUrl}/admin/lookups/allergens/2`);
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null);
  });
});
