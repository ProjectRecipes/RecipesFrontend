import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { Observable } from 'rxjs';

import { Page } from '../../core/models/page.model';
import { RecipeSummary } from '../../core/models/recipe.model';
import { RecipeFilters, createFilterForm, toRecipeFilters } from './models/recipe-filters.model';
import { SearchService } from './services/search.service';

/** Search page: search field, filter panel, recipe cards and paginator. */
@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
  standalone: false,
})
export class Search implements OnInit {
  private readonly searchService = inject(SearchService);

  readonly searchForm = new FormGroup({
    name: new FormControl('', { nonNullable: true }),
    filters: createFilterForm(),
  });
  readonly pageSize = 12;

  /** The last applied search; paging keeps it even if the form was changed. */
  private searchedName = '';
  private appliedFilters: RecipeFilters = toRecipeFilters(this.searchForm.controls.filters);
  pageIndex = 0;
  results$!: Observable<Page<RecipeSummary>>;

  ngOnInit(): void {
    this.loadResults();
  }

  onSearch(): void {
    this.searchedName = this.searchForm.controls.name.value;
    this.appliedFilters = toRecipeFilters(this.searchForm.controls.filters);
    this.pageIndex = 0;
    this.loadResults();
  }

  /** Resets every filter (keeps the search text) and shows the results again. */
  onClearFilters(): void {
    this.searchForm.controls.filters.reset();
    this.onSearch();
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.loadResults();
  }

  private loadResults(): void {
    this.results$ = this.searchService.searchRecipes({
      name: this.searchedName,
      filters: this.appliedFilters,
      page: this.pageIndex,
      size: this.pageSize,
    });
  }
}