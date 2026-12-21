import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { REPORT_STATUS_LABELS, REPORT_TARGET_LABELS } from '../../../../core/models/report.model';
import { ReportDecision, ReportDetails } from '../../models/admin-report.model';

/**
 * The administrator opens a report, looks at the reported content and decides (US-9.1).
 * A rejection needs a reason; when accepting, the content can also be removed.
 */
@Component({
  selector: 'app-report-review-dialog',
  standalone: false,
  templateUrl: './report-review-dialog.component.html',
  styleUrl: './report-review-dialog.component.scss',
})
export class ReportReviewDialog {
  readonly data = inject<ReportDetails>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ReportReviewDialog>);

  readonly statusLabels = REPORT_STATUS_LABELS;
  readonly targetLabels = REPORT_TARGET_LABELS;
  readonly canDecide = this.data.report.status === 'NEW';

  readonly form = new FormGroup({
    removeContent: new FormControl(false, { nonNullable: true }),
    rejectionReason: new FormControl('', { nonNullable: true, validators: Validators.maxLength(500) }),
  });

  accept(): void {
    this.dialogRef.close({ type: 'accept', removeContent: this.form.controls.removeContent.value } satisfies ReportDecision);
  }

  /** The reason is required only for a rejection, so it is checked here and not as a form validator. */
  reject(): void {
    const reason = this.form.controls.rejectionReason;
    if (!reason.value.trim()) {
      reason.setErrors({ required: true });
      reason.markAsTouched();
      return;
    }
    if (reason.invalid) {
      reason.markAsTouched();
      return;
    }
    this.dialogRef.close({ type: 'reject', rejectionReason: reason.value.trim() } satisfies ReportDecision);
  }
}
