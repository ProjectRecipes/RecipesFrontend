import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, filter, switchMap } from 'rxjs';

import {
  ConfirmDialog,
  ConfirmDialogData,
} from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { apiErrorMessage } from '../../../../core/utils/api-error';
import {
  PantryItemDialog,
  PantryItemDialogData,
} from '../../components/pantry-item-dialog/pantry-item-dialog.component';
import { PantryItem, PantryItemRequest, unitLabel } from '../../models/pantry.model';
import { PantryService } from '../../services/pantry.service';

/** The logged-in user's ingredient list (functionality 10). */
@Component({
  selector: 'app-my-ingredients',
  standalone: false,
  templateUrl: './my-ingredients.component.html',
  styleUrl: './my-ingredients.component.scss',
})
export class MyIngredients implements OnInit {
  private readonly pantryService = inject(PantryService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  items: PantryItem[] = [];
  loading = true;

  readonly unitLabel = unitLabel;

  ngOnInit(): void {
    this.load();
  }

  openAdd(): void {
    this.openDialog()
      .pipe(switchMap((request) => this.pantryService.add(request)))
      .subscribe(this.afterChange('Ingredient added.'));
  }

  openEdit(item: PantryItem): void {
    this.openDialog(item)
      .pipe(switchMap((request) => this.pantryService.update(item.id, request)))
      .subscribe(this.afterChange('Ingredient updated.'));
  }

  confirmDelete(item: PantryItem): void {
    this.dialog
      .open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
        data: {
          title: 'Remove ingredient',
          message: `Are you sure you want to remove "${item.ingredient.name}" from your ingredients?`,
          confirmText: 'Remove',
        },
      })
      .afterClosed()
      .pipe(
        filter((confirmed) => confirmed === true),
        switchMap(() => this.pantryService.delete(item.id)),
      )
      .subscribe(this.afterChange('Ingredient removed.'));
  }

  private load(): void {
    this.loading = true;
    this.pantryService.getMine().subscribe({
      next: (items) => {
        this.items = items;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.showError(error);
      },
    });
  }

  /** Opens the add/edit dialog and emits the entered data when the user saves. */
  private openDialog(item?: PantryItem): Observable<PantryItemRequest> {
    return this.dialog
      .open<PantryItemDialog, PantryItemDialogData, PantryItemRequest>(PantryItemDialog, {
        data: { item },
      })
      .afterClosed()
      .pipe(filter((request): request is PantryItemRequest => !!request));
  }

  /** After a successful change: show a message and reload the list. */
  private afterChange(message: string) {
    return {
      next: () => {
        this.snackBar.open(message, 'OK', { duration: 3000 });
        this.load();
      },
      error: (error: HttpErrorResponse) => this.showError(error),
    };
  }

  private showError(error: HttpErrorResponse): void {
    this.snackBar.open(apiErrorMessage(error, 'Something went wrong. Please try again.'), 'OK', {
      duration: 5000,
    });
  }
}