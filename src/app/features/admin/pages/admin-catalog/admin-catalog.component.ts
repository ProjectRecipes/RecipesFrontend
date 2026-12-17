import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CATALOGS } from '../../models/catalog-item.model';

@Component({
  selector: 'app-admin-catalog',
  standalone: false,
  templateUrl: './admin-catalog.component.html',
  styleUrl: './admin-catalog.component.scss',
})
export class AdminCatalog {
  readonly catalogs = CATALOGS;

  /** Opens the Category requests tab directly when the URL is /admin?tab=requests (e.g. from a notification). */
  readonly selectedTab =
    inject(ActivatedRoute).snapshot.queryParamMap.get('tab') === 'requests' ? CATALOGS.length : 0;
}
