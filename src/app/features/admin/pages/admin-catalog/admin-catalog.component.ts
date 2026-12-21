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

  /**
   * Opens a tab directly from the URL (e.g. from a notification):
   * /admin?tab=requests – Category requests, /admin?tab=reports – Reports.
   */
  readonly selectedTab = this.tabIndex(inject(ActivatedRoute).snapshot.queryParamMap.get('tab'));

  private tabIndex(tab: string | null): number {
    switch (tab) {
      case 'requests':
        return CATALOGS.length;
      case 'reports':
        return CATALOGS.length + 1;
      default:
        return 0;
    }
  }
}
