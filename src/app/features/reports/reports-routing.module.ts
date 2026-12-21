import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { MyReports } from './pages/my-reports/my-reports.component';

const routes: Routes = [{ path: '', component: MyReports }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportsRoutingModule {}
