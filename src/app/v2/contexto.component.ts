import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DesignSystemIconsModule } from '../shared/design-system-icons.module';
import { EmpresaContexto } from './empresa-contexto';
import { cadastro, rotulo, tipos } from './empresa.model';
import { TrocarEmpresaComponent } from './trocar-empresa.component';
import { V2Badge, V2Estado, mensagemErro } from './v2-ui';

@Component({
  selector: 'app-v2-contexto',
  providers: [EmpresaContexto],
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DesignSystemIconsModule, V2Badge, V2Estado],
  templateUrl: './contexto.component.html',
  styleUrl: './contexto.component.scss',
})
export class ContextoComponent {
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly contexto = inject(EmpresaContexto);
  protected readonly rotulo = rotulo;
  protected readonly tipos = tipos;
  protected readonly cadastro = cadastro;
  protected readonly erro = mensagemErro;

  protected trocar(): void {
    const id = this.contexto.id();
    if (id === null) return;
    this.dialog.open<TrocarEmpresaComponent, number, number>(TrocarEmpresaComponent, {
      data: id, width: '480px', maxWidth: 'calc(100vw - 24px)', autoFocus: 'input',
    }).afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(destino => {
      if (!destino || this.contexto.id() !== id) return;
      const rotaAtual = this.rota.firstChild?.snapshot.routeConfig?.path;
      const secao = rotaAtual === 'dados' || rotaAtual === 'adocao' ? rotaAtual : 'visao-geral';
      void this.router.navigate(['/v2/empresas', destino, secao], { queryParamsHandling: 'preserve' });
    });
  }
}
