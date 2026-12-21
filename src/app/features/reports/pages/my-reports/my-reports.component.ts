import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { filter, switchMap } from 'rxjs';

import {
  REPORT_STATUS_LABELS,
  REPORT_TARGET_LABELS,
  Report,
} from '../../../../core/models/report.model';
import { ReportService } from '../../../../core/services/report.service';
import { apiErrorMessage } from '../../../../core/utils/api-error';
import {
  ConfirmDialog,
  ConfirmDialogData,
} from '../../../../shared/components/confirm-dialog/confirm-dialog.component';

/** The user's reports with their status (US-9). */
@Component({
  selector: 'app-my-reports',
  standalone: false,
  templateUrl: './my-reports.component.html',
  styleUrl: './my-reports.component.scss',
})
export class MyReports implements OnInit {
  private readonly reportService = inject(ReportService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly statusLabels = REPORT_STATUS_LABELS;
  readonly targetLabels = REPORT_TARGET_LABELS;

  readonly reports = signal<Report[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.load();
  }

  /** A report can be withdrawn only while the administrator has not decided on it. */
  confirmWithdraw(report: Report): void {
    this.dialog
      .open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
        data: {
          title: 'Withdraw report',
          message: 'Are you sure you want to withdraw this report?',
          confirmText: 'Withdraw',
        },
      })
      .afterClosed()
      .pipe(
        filter((confirmed) => confirmed === true),
        switchMap(() => this.reportService.withdraw(report.id)),
      )
      .subscribe({
        next: (updated) => {
          this.reports.update((list) => list.map((r) => (r.id === updated.id ? updated : r)));
          this.snackBar.open('Report withdrawn.', 'OK', { duration: 3000 });
        },
        error: (error: HttpErrorResponse) =>
          this.snackBar.open(apiErrorMessage(error, 'Could not withdraw the report.'), 'OK', { duration: 5000 }),
      });
  }

  private load(): void {
    this.loading.set(true);
    this.reportService.getMine().subscribe({
      next: (reports) => {
        this.reports.set(reports);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Could not load your reports.', 'OK', { duration: 5000 });
      },
    });
  }
}
