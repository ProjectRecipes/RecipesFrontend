import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { guestGuard } from '../../core/guards/guest.guard';
import { Register } from './register/register.component';
import { Activate } from './activate/activate.component';
import { authGuard } from '../../core/guards/auth.guard';
import { ChangePassword } from './change-password/change-password.component';
import { ForgotPassword } from './forgot-password/forgot-password.component';
import { ResetPassword } from './reset-password/reset-password.component';
import { Login } from './login/login.component';

const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'register', component: Register, canActivate: [guestGuard] },
  { path: 'activate', component: Activate },
  { path: 'forgot-password', component: ForgotPassword, canActivate: [guestGuard] },
  { path: 'reset-password', component: ResetPassword },
  { path: 'change-password', component: ChangePassword, canActivate: [authGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AuthRoutingModule {}
