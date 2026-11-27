import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the layout shells
  { path: 'login', loadComponent: () => import('./pages/public/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/public/register.component').then((m) => m.RegisterPageComponent) },

  // App (guarded, sidebar layout)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'agenda', loadComponent: () => import('./pages/app/agenda.component').then((m) => m.AgendaPageComponent) },
      { path: 'consulta/:id', loadComponent: () => import('./pages/app/consult.component').then((m) => m.ConsultPageComponent) },
      { path: 'fila', loadComponent: () => import('./pages/app/queue.component').then((m) => m.QueuePageComponent) },
      { path: 'pacientes', loadComponent: () => import('./pages/app/patients.component').then((m) => m.PatientsPageComponent) },
      { path: 'receitas', loadComponent: () => import('./pages/app/prescriptions.component').then((m) => m.PrescriptionsPageComponent) },
      { path: 'configuracoes', loadComponent: () => import('./pages/app/settings.component').then((m) => m.SettingsPageComponent) },
    ],
  },

  // Public site (navbar + footer)
  {
    path: '',
    loadComponent: () => import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/home.component').then((m) => m.HomePageComponent) },
      { path: 'especialidades', loadComponent: () => import('./pages/public/specialties.component').then((m) => m.SpecialtiesPageComponent) },
      { path: 'medicos', loadComponent: () => import('./pages/public/doctors.component').then((m) => m.DoctorsPageComponent) },
      { path: 'como-funciona', loadComponent: () => import('./pages/public/how-it-works.component').then((m) => m.HowItWorksPageComponent) },
      { path: 'sobre', loadComponent: () => import('./pages/public/about.component').then((m) => m.AboutPageComponent) },
      { path: 'contato', loadComponent: () => import('./pages/public/contact.component').then((m) => m.ContactPageComponent) },
    ],
  },

  // 404
  { path: '**', loadComponent: () => import('./pages/app/not-found.component').then((m) => m.NotFoundPageComponent) },
];
