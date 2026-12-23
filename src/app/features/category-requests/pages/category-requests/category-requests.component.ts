import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { FormBuilder, FormGroupDirective, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CategoryRequest, STATUS_LABELS } from '../../models/category-request.model';
import { CategoryRequestService } from '../../services/category-request.service';
import { NotificationService } from '../../../../core/services/notification.service';

const EXPLANATION_MAX_LENGTH = 500;

/** Page where a user suggests a new ingredient category and follows their requests (US-3.3). */
@Component({
  selector: 'app-category-requests',
  templateUrl: './category-requests.component.html',
  styleUrl: './category-requests.component.scss',
  standalone: false,
})
export class CategoryRequests implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly snackBar = inject(MatSnackBar);
  private readonly requestService = inject(CategoryRequestService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly statusLabels = STATUS_LABELS;
  readonly explanationMaxLength = EXPLANATION_MAX_LENGTH;

  readonly requests = signal<CategoryRequest[]>([]);
  readonly loading = signal(false);
  readonly sending = signal(false);

  readonly form = this.fb.nonNullable.group({
    itemName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    proposedCategoryName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    explanation: ['', Validators.maxLength(EXPLANATION_MAX_LENGTH)],
  });

  ngOnInit(): void {
    this.loadRequests();

    // The status changes as soon as the administrator's decision arrives (US-14.B).
    this.notificationService.incoming$
      .pipe(
        filter((n) => n.type === 'CATEGORY_PROPOSAL_RESOLVED'),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.loadRequests());
  }

  loadRequests(): void {
    this.loading.set(true);
    this.requestService.getMine().subscribe({
      next: (requests) => {
        this.requests.set(requests);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Could not load your requests.', 'OK', { duration: 5000 });
      },
    });
  }

  submit(formDirective: FormGroupDirective): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { itemName, proposedCategoryName, explanation } = this.form.getRawValue();
    this.sending.set(true);
    this.requestService
      .create({
        itemName: itemName.trim(),
        proposedCategoryName: proposedCategoryName.trim(),
        explanation: explanation.trim() || null,
      })
      .subscribe({
        next: (created) => {
          this.sending.set(false);
          this.requests.update((list) => [created, ...list]);
          formDirective.resetForm();
          this.form.reset();
          this.snackBar.open('Your request was sent to the administrator.', 'OK', { duration: 3000 });
        },
        error: (error: HttpErrorResponse) => {
          this.sending.set(false);
          const message = error.error?.message ?? 'Sending failed. Please try again.';
          this.snackBar.open(message, 'OK', { duration: 5000 });
        },
      });
  }
}
