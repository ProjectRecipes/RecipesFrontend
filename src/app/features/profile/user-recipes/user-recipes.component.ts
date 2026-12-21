import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { Observable, catchError, map, of } from 'rxjs';

import { Page } from '../../../core/models/page.model';
import { RecipeSummary } from '../../../core/models/recipe.model';
import { ProfileService } from '../services/profile.service';

type RecipesState = { status: 'loaded'; page: Page<RecipeSummary> } | { status: 'error' };

@Component({
  selector: 'app-user-recipes',
  templateUrl: './user-recipes.component.html',
  styleUrl: './user-recipes.component.scss',
  standalone: false,
})
export class UserRecipes implements OnChanges {
  @Input({ required: true }) username!: string;
  @Input() isOwn = false;

  private readonly profileService = inject(ProfileService);

  readonly pageSize = 6;
  pageIndex = 0;
  state$!: Observable<RecipesState>;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['username']) {
      this.pageIndex = 0;
      this.load();
    }
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.load();
  }

  load(): void {
    this.state$ = this.profileService
      .getUserRecipes(this.username, this.pageIndex, this.pageSize)
      .pipe(
        map((page): RecipesState => ({ status: 'loaded', page })),
        catchError(() => of<RecipesState>({ status: 'error' })),
      );
  }
}
