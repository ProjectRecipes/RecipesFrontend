import { Component, EventEmitter, Input, Output, inject } from '@angular/core';

import { LookupService } from '../../../../core/services/lookup.service';
import { FilterForm, PREPARATION_TYPES } from '../../models/recipe-filters.model';

/** Filter fields on the search page. The values live in the search page's form. */
@Component({
  selector: 'app-filter-panel',
  templateUrl: './filter-panel.component.html',
  styleUrl: './filter-panel.component.scss',
  standalone: false,
})
export class FilterPanel {
  private readonly lookupService = inject(LookupService);

  @Input({ required: true }) form!: FilterForm;
  @Output() clearFilters = new EventEmitter<void>();

  /** Values for the dropdowns come from the lists the administrator manages. */
  readonly dishTypes$ = this.lookupService.getAll('dish-types');
  readonly mealTypes$ = this.lookupService.getAll('meal-types');
  readonly dietTypes$ = this.lookupService.getAll('diet-types');
  readonly allergens$ = this.lookupService.getAll('allergens');
  readonly preparationTypes = PREPARATION_TYPES;
}