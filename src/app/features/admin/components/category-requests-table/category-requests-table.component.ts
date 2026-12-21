import { AfterViewInit, Component, DestroyRef, OnInit, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { filter, switchMap } from 'rxjs';

import { CatalogItem } from '../../models/catalog-item.model';
import {
  CategoryRequest,
  CategoryRequestDecision,
  CategoryRequestStatus,
  DecisionType,
  STATUS_LABELS,
} from '../../models/category-request.model';
import { NotificationService } from '../../../../core/services/notification.service';
import { CatalogService } from '../../services/catalog.service';
import { CategoryRequestAdminService } from '../../services/category-request-admin.service';
import {
  RequestDecisionDialog,
  RequestDecisionDialogData,
} from '../request-decision-dialog/request-decision-dialog.component';

const SUCCESS_MESSAGES: Record<DecisionType, string> = {
  accept: 'Request accepted. The new category was created.',
  reject: 'Request rejected.',
  alternative: 'Alternative category suggested.',
};

/** Admin table of ingredient category requests with accept / reject / suggest actions (US-3.3). */
@Component({
  selector: 'app-category-requests-table',
  standalone: false,
  templateUrl: './category-requests-table.component.html',
  styleUrl: './category-requests-table.component.scss',
})
export class CategoryRequestsTable implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  private readonly requestService = inject(CategoryRequestAdminService);
  private readonly catalogService = inject(CatalogService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly statusLabels = STATUS_LABELS;
  readonly statuses = Object.keys(STATUS_LABELS) as CategoryRequestStatus[];
  readonly displayedColumns = ['proposedCategoryName', 'itemName', 'proposerUsername', 'createdAt', 'status', 'actions'];
  readonly dataSource = new MatTableDataSource<CategoryRequest>([]);

  statusFilter: CategoryRequestStatus | null = 'PENDING';
  loading = false;

  ngOnInit(): void {
    this.load();

    // A new request appears in the table as soon as its notification arrives (US-14.B).
    this.notificationService.incoming$
      .pipe(
        filter((n) => n.type === 'CATEGORY_PROPOSAL_CREATED'),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.load());
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  statusLabel(status: CategoryRequestStatus): string {
    return STATUS_LABELS[status] ?? status;
  }

  onStatusChange(status: CategoryRequestStatus | null): void {
    this.statusFilter = status;
    this.load();
  }

  decide(request: CategoryRequest, type: DecisionType): void {
    const categories$ = this.catalogService.getAll('ingredient-categories');
    categories$
      .pipe(
        switchMap((categories: CatalogItem[]) =>
          this.dialog
            .open<RequestDecisionDialog, RequestDecisionDialogData, CategoryRequestDecision>(
              RequestDecisionDialog,
              { data: { type, request, categories } },
            )
            .afterClosed(),
        ),
        filter((decision): decision is CategoryRequestDecision => !!decision),
        switchMap((decision) => this.requestService.decide(request.id, type, decision)),
      )
      .subscribe({
        next: () => {
          this.snackBar.open(SUCCESS_MESSAGES[type], 'OK', { duration: 3000 });
          this.load();
        },
        error: (error: HttpErrorResponse) => this.showError(error),
      });
  }

  private load(): void {
    this.loading = true;
    this.requestService.getAll(this.statusFilter ?? undefined).subscribe({
      next: (requests) => {
        this.dataSource.data = requests;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.showError(error);
      },
    });
  }

  private showError(error: HttpErrorResponse): void {
    const message = error.error?.message ?? 'Something went wrong. Please try again.';
    this.snackBar.open(message, 'OK', { duration: 5000 });
  }
}
