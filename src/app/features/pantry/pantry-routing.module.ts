import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { MyIngredients } from './pages/my-ingredients/my-ingredients.component';

const routes: Routes = [{ path: '', component: MyIngredients }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PantryRoutingModule {}