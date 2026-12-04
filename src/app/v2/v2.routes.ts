import { Routes } from '@angular/router';
import { AuthGuard } from '../pages/authentication/guards/auth.guard';

export const V2_ROUTES: Routes = [{
  path: '',
  loadComponent: () => import('./v2-shell.component').then(m => m.V2ShellComponent),
  canActivateChild: [AuthGuard],
  children: [
    { path: '', pathMatch: 'full', redirectTo: 'empresas' },
    {
      path: 'empresas', pathMatch: 'full',
      loadComponent: () => import('./diretorio.component').then(m => m.DiretorioComponent),
    },
    {
      path: 'empresas/:empresaId',
      loadComponent: () => import('./contexto.component').then(m => m.ContextoComponent),
      children: [
        { path: '', pathMatch: 'full', redirectTo: 'visao-geral' },
        {
          path: 'visao-geral',
          loadComponent: () => import('./empresa-perfil.component').then(m => m.EmpresaPerfilComponent),
        },
        {
          path: 'dados', data: { cadastral: true },
          loadComponent: () => import('./empresa-perfil.component').then(m => m.EmpresaPerfilComponent),
        },
        {
          path: 'adocao',
          loadComponent: () => import('./empresa-adocao.component').then(m => m.EmpresaAdocaoComponent),
        },
      ],
    },
  ],
}];
