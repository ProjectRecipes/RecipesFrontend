import { AfterViewInit, Component, OnInit, ViewChild, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { filter, map, switchMap } from 'rxjs';

import {
  REPORT_STATUS_LABELS,
  REPORT_TARGET_LABELS,
  Report,
  ReportStatus,
  ReportTargetType,
} from '../../../../core/models/report.model';
import { apiErrorMessage } from '../../../../core/utils/api-error';
import {
  REPORT_VIEW_STATUSES,
  ReportDecision,
  ReportDetails,
  ReportView,
} from '../../models/admin-report.model';
import { ReportAdminService } from '../../services/report-admin.service';
import { ReportReviewDialog } from '../report-review-dialog/report-review-dialog.component';

/** Admin table of active and processed reports (US-9.1). */
@Component({
  selector: 'app-reports-table',
  standalone: false,
  templateUrl: './reports-table.component.html',
  styleUrl: './reports-table.component.scss',
})
export class ReportsTable implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  private readonly reportService = inject(ReportAdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['content', 'reason', 'reporterUsername', 'createdAt', 'status', 'actions'];
  readonly dataSource = new MatTableDataSource<Report>([]);

  view: ReportView = 'active';
  loading = false;

  ngOnInit(): void {
    this.load();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  statusLabel(status: ReportStatus): string {
    return REPORT_STATUS_LABELS[status] ?? status;
  }

  targetLabel(type: ReportTargetType): string {
    return REPORT_TARGET_LABELS[type] ?? type;
  }

  onViewChange(view: ReportView): void {
    this.view = view;
    this.load();
  }

  /** Loads the report with its content, opens the review dialog and sends the decision. */
  open(report: Report): void {
    this.reportService
      .getDetails(report.id)
      .pipe(
        switchMap((details) =>
          this.dialog
            .open<ReportReviewDialog, ReportDetails, ReportDecision>(ReportReviewDialog, { data: details })
            .afterClosed(),
        ),
        filter((decision): decision is ReportDecision => !!decision),
        // keep the decision for the success message
        switchMap((decision) => this.reportService.decide(report.id, decision).pipe(map(() => decision))),
      )
      .subscribe({
        next: (decision) => {
          const message =
            decision.type === 'reject'
              ? 'Report rejected.'
              : decision.removeContent
                ? 'Report accepted and the content was removed.'
                : 'Report accepted.';
          this.snackBar.open(message, 'OK', { duration: 3000 });
          this.load();
        },
        error: (error: HttpErrorResponse) => this.showError(error),
      });
  }

  private load(): void {
    this.loading = true;
    this.reportService.getAll(REPORT_VIEW_STATUSES[this.view]).subscribe({
      next: (reports) => {
        this.dataSource.data = reports;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.showError(error);
      },
    });
  }

  private showError(error: HttpErrorResponse): void {
    this.snackBar.open(apiErrorMessage(error, 'Something went wrong. Please try again.'), 'OK', {
      duration: 5000,
    });
  }
}
