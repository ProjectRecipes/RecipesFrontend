import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthRoutingModule } from './auth-routing.module';
import { Login } from './login/login.component';
import { Register } from './register/register.component';
import { Activate } from './activate/activate.component';
import { ChangePassword } from './change-password/change-password.component';
import { ForgotPassword } from './forgot-password/forgot-password.component';
import { ResetPassword } from './reset-password/reset-password.component';



@NgModule({
  declarations: [
    Login,
    Register,
    Activate,
    ChangePassword,
    ForgotPassword,
    ResetPassword,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    AuthRoutingModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
})
export class AuthModule {}
