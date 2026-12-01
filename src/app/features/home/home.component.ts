import { Component, OnInit, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { RecipeSummary } from '../../core/models/recipe.model';
import { CookableRecipe, HomeService } from './services/home.service';

/** Recipe views on the home page. */
export type HomeView = 'popular' | 'newest' | 'cookable';

/** A link to another feature of the app. */
interface NavLink {
  label: string;
  icon: string;
  route: string;
  /** False while the page does not exist yet; the button is shown disabled. */
  available: boolean;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  standalone: false,
})
export class Home implements OnInit {
  private readonly homeService = inject(HomeService);

  /** Only a logged-in user has an ingredient list, so only they see "What I can cook". */
  get isLoggedIn(): boolean {
    return this.homeService.getCurrentUsername() !== null;
  }

  /** Popular recipes are the default view (per the spec). */
  view: HomeView = 'popular';
  recipes$!: Observable<RecipeSummary[] | CookableRecipe[]>;

  readonly navLinks: NavLink[] = [
    { label: 'Search recipes', icon: 'search', route: '/search', available: false },
    { label: 'My ingredients', icon: 'kitchen', route: '/ingredients', available: false },
    { label: 'Shopping lists', icon: 'shopping_cart', route: '/shopping-lists', available: false },
    { label: 'Recipe map', icon: 'public', route: '/map', available: false },
    { label: 'Profile', icon: 'person', route: '/profile', available: true },
  ];

  ngOnInit(): void {
    this.loadRecipes();
  }

  onViewChange(view: HomeView): void {
    this.view = view;
    this.loadRecipes();
  }

  /** Missing ingredients (only in the "What I can cook" view), otherwise `null`. */
  missingIngredients(recipe: RecipeSummary | CookableRecipe): string[] | null {
    return 'missingIngredients' in recipe ? recipe.missingIngredients : null;
  }

  private loadRecipes(): void {
    switch (this.view) {
      case 'popular':
        this.recipes$ = this.homeService.getPopularRecipes();
        break;
      case 'newest':
        this.recipes$ = this.homeService.getNewestRecipes();
        break;
      case 'cookable':
        this.recipes$ = this.homeService.getCookableRecipes();
        break;
    }
  }
}
