import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
  path: 'profile',
  loadComponent: () =>
    import('./profile/profile.component').then(m => m.ProfileComponent)
},
  {
    path: 'users',
    loadComponent: () =>
      import('./users/users.component').then(m => m.UsersComponent)
  },
  {
    path: 'categories',
    loadComponent: () =>
      import('./categories/categories.component').then(m => m.CategoriesComponent)
  },
  {
    path: 'stats',
    loadComponent: () =>
      import('./stats/stats.component').then(m => m.StatsComponent)
  },
  {
    path: 'supervision',
    loadComponent: () =>
      import('./supervision/supervision.component').then(m => m.SupervisionComponent)
  }
];