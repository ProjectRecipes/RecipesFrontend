import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ReportTargetType } from '../../../core/models/report.model';
import { ReportService } from '../../../core/services/report.service';
import { apiErrorMessage } from '../../../core/utils/api-error';

export interface ReportDialogData {
  targetType: ReportTargetType;
  targetId: number;
  /** Shown in the dialog title, e.g. the recipe title. */
  targetTitle: string;
}

const REASON_MAX_LENGTH = 500;

/** Dialog where the user writes why the content is inappropriate (US-9). */
@Component({
  selector: 'app-report-dialog',
  standalone: false,
  templateUrl: './report-dialog.component.html',
  styleUrl: './report-dialog.component.scss',
})
export class ReportDialog {
  readonly data = inject<ReportDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ReportDialog>);
  private readonly reportService = inject(ReportService);
  private readonly snackBar = inject(MatSnackBar);

  readonly reasonMaxLength = REASON_MAX_LENGTH;
  readonly sending = signal(false);

  /** [formGroup] on the <form> is needed so (ngSubmit) runs instead of a page reload. */
  readonly form = new FormGroup({
    reason: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(5), Validators.maxLength(REASON_MAX_LENGTH)],
    }),
  });

  get reason(): FormControl<string> {
    return this.form.controls.reason;
  }

  send(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.sending.set(true);
    this.reportService
      .create({ targetType: this.data.targetType, targetId: this.data.targetId, reason: this.reason.value.trim() })
      .subscribe({
        next: () => {
          this.snackBar.open('Thank you. The administrator will review your report.', 'OK', { duration: 4000 });
          this.dialogRef.close(true);
        },
        error: (error: HttpErrorResponse) => {
          this.sending.set(false);
          this.snackBar.open(apiErrorMessage(error, 'Could not send the report.'), 'OK', { duration: 5000 });
        },
      });
  }
}
