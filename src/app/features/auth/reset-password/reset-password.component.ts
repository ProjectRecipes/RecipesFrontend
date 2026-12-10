import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { ErrorStateMatcher, ShowOnDirtyErrorStateMatcher } from '@angular/material/core';
import { ActivatedRoute } from '@angular/router';

import { apiErrorMessage } from '../../../core/utils/api-error';
import { PasswordService } from '../service/password.service';
import { PASSWORD_PATTERN, matchControlValidator } from '../validators/register.validators';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss',
  standalone: false,
  providers: [{ provide: ErrorStateMatcher, useClass: ShowOnDirtyErrorStateMatcher }],
})
export class ResetPassword {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly passwordService = inject(PasswordService);

  readonly token = this.route.snapshot.queryParamMap.get('token');

  hidePassword = true;
  saving = false;
  done = false;
  errorMessage: string | null = null;

  readonly form = this.fb.nonNullable.group({
    newPassword: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(64),
        Validators.pattern(PASSWORD_PATTERN),
      ],
    ],
    confirmPassword: ['', [Validators.required, matchControlValidator('newPassword')]],
  });

  constructor() {
    this.form.controls.newPassword.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.form.controls.confirmPassword.updateValueAndValidity());
  }

  submit(): void {
    if (!this.token || this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.errorMessage = null;

    this.passwordService
      .resetPassword({ token: this.token, ...this.form.getRawValue() })
      .subscribe({
        next: () => {
          this.done = true;
        },
        error: (error: HttpErrorResponse) => {
          this.saving = false;
          this.errorMessage = apiErrorMessage(error, 'The password could not be reset.');
        },
      });
  }
}