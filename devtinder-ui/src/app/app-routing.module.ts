import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LoginComponent }       from './auth/login/login.component';
import { SignUpComponent }       from './auth/sign-up/sign-up.component';
import { DashboardComponent }   from './private/dashboard/dashboard.component';
import { ProfileComponent }     from './private/profile/profile.component';
import { RequestsComponent }    from './private/requests/requests.component';
import { ConnectionsComponent } from './private/connections/connections.component';
import { AuthGuard }            from './guards/auth.guard';

const routes: Routes = [
  { path: '',         redirectTo: '/login', pathMatch: 'full' },
  { path: 'login',   component: LoginComponent },
  { path: 'signUp',  component: SignUpComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'requests',
    component: RequestsComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'connections',
    component: ConnectionsComponent,
    canActivate: [AuthGuard],
  },
  { path: '**', redirectTo: '/login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
