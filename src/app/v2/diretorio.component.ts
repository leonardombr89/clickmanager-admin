import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { PainelLateral } from './painel-lateral';
import { PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BehaviorSubject, combineLatest, distinctUntilChanged, map, switchMap } from 'rxjs';
import { DesignSystemIconsModule } from '../shared/design-system-icons.module';
import { assinaturas, cadastro, Consulta, Filtros, lerConsulta, onboarding, parametros, recencia, rotulo, tamanhos, tipos } from './empresa.model';
import { carregar, EmpresasApi } from './empresas.api';
import { FiltrosDialogComponent } from './filtros-dialog.component';
import { V2Indicadores } from './v2-indicadores';
import { V2Badge, V2Busca, V2Estado, V2Tabela, mensagemErro } from './v2-ui';

@Component({
  selector: 'app-v2-diretorio',
  imports: [RouterLink, DatePipe, DecimalPipe, DesignSystemIconsModule, V2Badge, V2Busca, V2Estado, V2Indicadores, V2Tabela],
  templateUrl: './diretorio.component.html',
  styleUrl: './diretorio.component.scss',
})
export class DiretorioComponent {
  private readonly api = inject(EmpresasApi);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly painel = inject(PainelLateral);
  private readonly destroyRef = inject(DestroyRef);
  private readonly buscaRota = this.rota.queryParamMap.pipe(
    map(lerConsulta),
    distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
  );
  private readonly tentarLista = new BehaviorSubject<void>(undefined);
  private readonly tentarResumo = new BehaviorSubject<void>(undefined);

  protected readonly consulta = toSignal(this.buscaRota, { initialValue: lerConsulta(this.rota.snapshot.queryParamMap) });
  protected readonly lista = toSignal(combineLatest([this.buscaRota, this.tentarLista]).pipe(
    switchMap(([consulta]) => carregar(this.api.listar(consulta))),
  ), { initialValue: { estado: 'carregando' } as const });
  protected readonly resumo = toSignal(this.tentarResumo.pipe(switchMap(() => carregar(this.api.resumo()))),
    { initialValue: { estado: 'carregando' } as const });
  protected readonly quantidadeFiltros = computed(() => Object.keys(this.consulta().filtros).length);
  protected readonly metricas = computed(() => {
    const resumo = this.resumo();
    if (resumo.estado !== 'pronto') return [];
    const { total, indicadores } = resumo.dados;
    return [
      { label: 'Empresas', valor: total, essencial: true },
      { label: 'Cadastro ativo', valor: indicadores.cadastro.ATIVA },
      { label: 'Assinatura ativa', valor: indicadores.assinatura.ATIVA, essencial: true },
      { label: 'Trial', valor: indicadores.assinatura.TRIAL },
      { label: 'Onboarding em andamento', valor: indicadores.onboarding.EM_ANDAMENTO },
      { label: 'Sem evento recente', valor: indicadores.recencia.SEM_ATIVIDADE_RECENTE + indicadores.recencia.SEM_ATIVIDADE_REGISTRADA },
    ];
  });
  protected readonly colunas = [
    { key: 'empresa', label: 'Empresa' }, { key: 'assinatura', label: 'Assinatura' },
    { key: 'cadastro', label: 'Cadastro' }, { key: 'onboarding', label: 'Onboarding' },
    { key: 'recencia', label: 'Último evento' },
  ];
  protected readonly rotulo = rotulo;
  protected readonly tipos = tipos;
  protected readonly cadastro = cadastro;
  protected readonly assinaturas = assinaturas;
  protected readonly onboarding = onboarding;
  protected readonly recencia = recencia;
  protected readonly tamanhos = tamanhos;
  protected readonly erro = mensagemErro;

  protected atualizarResumo(): void { this.tentarResumo.next(); }
  protected atualizarLista(): void { this.tentarLista.next(); }
  protected buscar(busca: string): void { this.navegar({ busca: busca.trim(), pagina: 0 }); }
  protected limpar(): void { this.navegar({ busca: '', filtros: {}, pagina: 0 }); }
  protected paginar(evento: PageEvent): void {
    this.navegar({ pagina: evento.pageSize === this.consulta().tamanho ? evento.pageIndex : 0, tamanho: evento.pageSize });
  }

  protected filtrar(): void {
    this.painel.abrir<FiltrosDialogComponent, Filtros, Filtros>(FiltrosDialogComponent, {
      data: this.consulta().filtros,
    }).afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(filtros => {
      if (filtros && !this.filtrosIguais(filtros, this.consulta().filtros)) {
        this.navegar({ filtros, pagina: 0 });
      }
    });
  }

  private filtrosIguais(a: Filtros, b: Filtros): boolean {
    const chaves = Object.keys(a) as (keyof Filtros)[];
    return chaves.length === Object.keys(b).length && chaves.every(chave => a[chave] === b[chave]);
  }

  private navegar(alteracoes: Partial<Consulta>): void {
    void this.router.navigate([], {
      relativeTo: this.rota, queryParams: parametros({ ...this.consulta(), ...alteracoes }),
    });
  }
}
