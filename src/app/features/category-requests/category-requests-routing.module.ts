import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CategoryRequests } from './pages/category-requests/category-requests.component';

const routes: Routes = [{ path: '', component: CategoryRequests }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CategoryRequestsRoutingModule {}
