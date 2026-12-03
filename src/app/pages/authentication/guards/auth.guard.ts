import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateChild, Router, RouterStateSnapshot } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivateChild {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  canActivateChild(child: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const obrigatoria = child.data['trocaObrigatoria'] === true;
    const login = this.router.createUrlTree(['/login'], {
      queryParams: obrigatoria ? {} : { continuar: state.url },
    });

    return this.auth.carregarConta().pipe(
      map(conta => {
        if (!conta) return login;
        if (conta.trocaObrigatoria !== obrigatoria) {
          return this.router.createUrlTree([conta.trocaObrigatoria ? '/alterar-senha' : '/minha-conta']);
        }
        return true;
      }),
      catchError(() => of(login))
    );
  }
}
