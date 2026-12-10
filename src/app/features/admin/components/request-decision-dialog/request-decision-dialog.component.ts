import { Component, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { CatalogItem } from '../../models/catalog-item.model';
import {
  CategoryRequest,
  CategoryRequestDecision,
  DecisionType,
} from '../../models/category-request.model';

export interface RequestDecisionDialogData {
  type: DecisionType;
  request: CategoryRequest;
  categories: CatalogItem[];
}

const TITLES: Record<DecisionType, string> = {
  accept: 'Accept request',
  reject: 'Reject request',
  alternative: 'Suggest an existing category',
};

/** Dialog where the administrator confirms a decision and can leave a message for the user. */
@Component({
  selector: 'app-request-decision-dialog',
  standalone: false,
  templateUrl: './request-decision-dialog.component.html',
  styleUrl: './request-decision-dialog.component.scss',
})
export class RequestDecisionDialog {
  readonly data = inject<RequestDecisionDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<RequestDecisionDialog>);
  private readonly fb = inject(FormBuilder);

  readonly title = TITLES[this.data.type];
  readonly isAlternative = this.data.type === 'alternative';

  readonly form = this.fb.group({
    categoryId: [null as number | null, this.isAlternative ? Validators.required : []],
    adminResponse: ['', Validators.maxLength(500)],
  });

  confirm(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { categoryId, adminResponse } = this.form.getRawValue();
    const decision: CategoryRequestDecision = { adminResponse: adminResponse?.trim() || null };
    if (this.isAlternative && categoryId != null) {
      decision.categoryId = categoryId;
    }
    this.dialogRef.close(decision);
  }
}
