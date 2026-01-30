import { Routes } from '@angular/router';
import { LoginComponent } from './features/login/login.component';
import { TaskDashboardComponent } from './features/tasks/task-dashboard.component';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: TaskDashboardComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
