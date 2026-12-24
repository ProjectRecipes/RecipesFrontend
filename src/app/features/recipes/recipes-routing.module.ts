import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { authGuard } from '../../core/guards/auth.guard';
import { CreateRecipe } from './pages/create-recipe/create-recipe.component';
import { RecipeDetails } from './pages/recipe-details/recipe-details.component';

const routes: Routes = [
  { path: 'new', component: CreateRecipe, canActivate: [authGuard] },
  { path: ':id', component: RecipeDetails },
  { path: ':id/edit', component: CreateRecipe, canActivate: [authGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RecipesRoutingModule {}
