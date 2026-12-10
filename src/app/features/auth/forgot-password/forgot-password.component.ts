import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';

import { apiErrorMessage } from '../../../core/utils/api-error';
import { PasswordService } from '../service/password.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
  standalone: false,
})
export class ForgotPassword {
  private readonly fb = inject(FormBuilder);
  private readonly passwordService = inject(PasswordService);

  sending = false;
  errorMessage: string | null = null;
  sentMessage: string | null = null;

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  submit(): void {
    if (this.form.invalid || this.sending) {
      this.form.markAllAsTouched();
      return;
    }
    this.sending = true;
    this.errorMessage = null;

    this.passwordService.forgotPassword(this.form.getRawValue().email.trim()).subscribe({
      next: (response) => {
        this.sentMessage = response.message;
      },
      error: (error: HttpErrorResponse) => {
        this.sending = false;
        this.errorMessage = apiErrorMessage(error, 'The request failed. Please try again.');
      },
    });
  }
}