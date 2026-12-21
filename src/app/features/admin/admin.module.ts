import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { UsersTable } from './components/users-table/users-table.component';
import { SharedModule } from '../../shared/shared.module';
import { AdminRoutingModule } from './admin-routing.module';
import { AdminCatalog } from './pages/admin-catalog/admin-catalog.component';
import { CatalogTable } from './components/catalog-table/catalog-table.component';
import { CatalogDialog } from './components/catalog-dialog/catalog-dialog.component';
import { CategoryRequestsTable } from './components/category-requests-table/category-requests-table.component';
import { RequestDecisionDialog } from './components/request-decision-dialog/request-decision-dialog.component';
import { ReportsTable } from './components/reports-table/reports-table.component';
import { ReportReviewDialog } from './components/report-review-dialog/report-review-dialog.component';

@NgModule({
  declarations: [
    AdminCatalog,
    CatalogTable,
    CatalogDialog,
    CategoryRequestsTable,
    RequestDecisionDialog,
    ReportsTable,
    ReportReviewDialog,
    UsersTable,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    AdminRoutingModule,
    SharedModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatTabsModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatProgressBarModule,
    MatSelectModule,
    MatCheckboxModule,
  ],
})
export class AdminModule {}
