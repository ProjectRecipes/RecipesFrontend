import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EMPTY, Observable, catchError, filter, switchMap, tap } from 'rxjs';

import { apiErrorMessage } from '../../../core/utils/api-error';
import {
  ConfirmDialog,
  ConfirmDialogData,
} from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RecipeService } from './recipe.service';

@Injectable({ providedIn: 'root' })
export class DeleteRecipeService {
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly recipeService = inject(RecipeService);

  /** Emits only when the user confirmed and the recipe is deleted. */
  confirmAndDelete(recipe: { id: number; title: string }): Observable<void> {
    return this.dialog
      .open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
        data: {
          title: 'Delete recipe',
          message: `Are you sure you want to delete "${recipe.title}"? This cannot be undone.`,
          confirmText: 'Delete',
        },
      })
      .afterClosed()
      .pipe(
        filter((confirmed) => confirmed === true),
        switchMap(() => this.recipeService.delete(recipe.id)),
        tap(() => {
          this.snackBar.open(`"${recipe.title}" has been deleted.`, 'OK', { duration: 3000 });
        }),
        catchError((error: HttpErrorResponse) => {
          this.snackBar.open(apiErrorMessage(error, 'The recipe could not be deleted.'), 'OK', {
            duration: 5000,
          });
          return EMPTY;
        }),
      );
  }
}
