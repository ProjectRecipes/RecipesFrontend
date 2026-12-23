import { formatDate } from '@angular/common';
import { Component, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Observable, debounceTime, distinctUntilChanged, map, startWith, switchMap } from 'rxjs';

import { MEASUREMENTS, Ingredient, Measurement, PantryItem, PantryItemRequest } from '../../models/pantry.model';
import { PantryService } from '../../services/pantry.service';

export interface PantryItemDialogData {
  /** The item being changed; empty when adding a new one. */
  item?: PantryItem;
}

/** The ingredient must be chosen from the list, not only typed. */
function ingredientSelected(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'object' && control.value !== null ? null : { notSelected: true };
}

/** yyyy-MM-dd from the backend -> date for the calendar. */
function toDate(value: string | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Date from the calendar -> yyyy-MM-dd. toISOString() is not used because it converts to UTC and can move the day. */
function toIsoDate(date: Date | null): string | null {
  return date ? formatDate(date, 'yyyy-MM-dd', 'en-US') : null;
}

@Component({
  selector: 'app-pantry-item-dialog',
  standalone: false,
  templateUrl: './pantry-item-dialog.component.html',
  styleUrl: './pantry-item-dialog.component.scss',
})
export class PantryItemDialog {
  readonly data = inject<PantryItemDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<PantryItemDialog>);
  private readonly pantryService = inject(PantryService);

  readonly isEdit = !!this.data.item;
  readonly measurements = MEASUREMENTS;

  readonly form = new FormGroup({
    ingredient: new FormControl<Ingredient | string | null>(this.data.item?.ingredient ?? null, [
      Validators.required,
      ingredientSelected,
    ]),
    brand: new FormControl(this.data.item?.brand ?? '', Validators.maxLength(100)),
    quantity: new FormControl<number | null>(this.data.item?.quantity ?? null, Validators.min(0.01)),
    unit: new FormControl<Measurement | null>(this.data.item?.unit ?? null),
    expiryDate: new FormControl<Date | null>(toDate(this.data.item?.expiryDate)),
  });

  /** Ingredients from the predefined list that match the typed text. */
  readonly options$: Observable<Ingredient[]> = this.form.controls.ingredient.valueChanges.pipe(
    startWith(this.form.controls.ingredient.value),
    map((value) => (typeof value === 'string' ? value : (value?.name ?? ''))),
    debounceTime(200),
    distinctUntilChanged(),
    switchMap((name) => this.pantryService.searchIngredients(name.trim())),
  );

  displayIngredient(ingredient: Ingredient | string | null): string {
    return typeof ingredient === 'string' ? ingredient : (ingredient?.name ?? '');
  }

  /** When an ingredient is chosen and no unit is set yet, its default unit is used. */
  onIngredientSelected(event: MatAutocompleteSelectedEvent): void {
    const ingredient = event.option.value as Ingredient;
    if (!this.form.controls.unit.value) {
      this.form.controls.unit.setValue(ingredient.unit);
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const request: PantryItemRequest = {
      ingredientId: (value.ingredient as Ingredient).id,
      brand: value.brand?.trim() || null,
      quantity: value.quantity,
      unit: value.unit,
      expiryDate: toIsoDate(value.expiryDate),
    };
    this.dialogRef.close(request);
  }
}