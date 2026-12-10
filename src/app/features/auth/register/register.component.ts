import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { ErrorStateMatcher, ShowOnDirtyErrorStateMatcher } from '@angular/material/core';

import { RegistrationService } from '../service/registration.service';

import {
  PASSWORD_PATTERN,
  USERNAME_PATTERN,
  availabilityValidator,
  matchControlValidator,
} from '../validators/register.validators';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  standalone: false,
  providers: [{ provide: ErrorStateMatcher, useClass: ShowOnDirtyErrorStateMatcher }],
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly registrationService = inject(RegistrationService);

  hidePassword = true;
  submitting = false;
  errorMessage: string | null = null;
  registeredEmail: string | null = null;

  readonly form = this.fb.nonNullable.group({
    username: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(50),
        Validators.pattern(USERNAME_PATTERN),
      ],
      availabilityValidator((value) => this.registrationService.isUsernameAvailable(value)),
    ],
    email: [
      '',
      [Validators.required, Validators.email, Validators.maxLength(100)],
      availabilityValidator((value) => this.registrationService.isEmailAvailable(value)),
    ],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(64),
        Validators.pattern(PASSWORD_PATTERN),
      ],
    ],
    confirmPassword: ['', [Validators.required, matchControlValidator('password')]],
  });

  constructor() {
    this.form.controls.password.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.form.controls.confirmPassword.updateValueAndValidity());
  }

  submit(): void {
    if (this.form.invalid || this.form.pending || this.submitting) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting = true;
    this.errorMessage = null;

    const request = this.form.getRawValue();
    this.registrationService.register(request).subscribe({
      next: () => {
        this.registeredEmail = request.email.trim();
      },
      error: (error: HttpErrorResponse) => {
        this.submitting = false;
        this.errorMessage = this.errorText(error);
      },
    });
  }

  private errorText(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'The server is not available. Please try again later.';
    }
    const body = error.error as { message?: string; errors?: Record<string, string> } | null;
    const firstFieldError = body?.errors ? Object.values(body.errors)[0] : undefined;
    return firstFieldError ?? body?.message ?? 'Registration failed. Please try again.';
  }
}
