import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { Observable } from 'rxjs';

import { Page } from '../../core/models/page.model';
import { RecipeSummary } from '../../core/models/recipe.model';
import { SearchService } from './services/search.service';

/** Search page: search field, recipe cards and paginator. */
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
  });
  readonly pageSize = 12;

  /** The text of the last search; paging keeps it even if the field was changed. */
  private searchedName = '';
  pageIndex = 0;
  results$!: Observable<Page<RecipeSummary>>;

  ngOnInit(): void {
    this.loadResults();
  }

  onSearch(): void {
    this.searchedName = this.searchForm.controls.name.value;
    this.pageIndex = 0;
    this.loadResults();
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.loadResults();
  }

  private loadResults(): void {
    this.results$ = this.searchService.searchRecipes({
      name: this.searchedName,
      page: this.pageIndex,
      size: this.pageSize,
    });
  }
}