import { DecimalPipe } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { DesignSystemIconsModule } from '../shared/design-system-icons.module';

export interface IndicadorV2 {
  label: string;
  valor: string | number;
  detalhe?: string;
  essencial?: boolean;
}

@Component({
  selector: 'app-v2-indicadores',
  imports: [DecimalPipe, DesignSystemIconsModule],
  template: `
    <dl [attr.id]="grupoCompactavel() || null" [class.diretorio]="grupoCompactavel()" [class.recolhido]="grupoCompactavel() && !expandido()">
      @for (item of itens(); track item.label) {
        <div [class.indicador-secundario]="grupoCompactavel() && !item.essencial">
          <dt>{{ item.label }}</dt>
          <dd>
            <strong>{{ numerico(item.valor) ? (item.valor | number) : item.valor }}</strong>
            @if (item.detalhe) { <small>{{ item.detalhe }}</small> }
          </dd>
        </div>
      }
    </dl>
    @if (grupoCompactavel()) {
      <button type="button" [attr.aria-controls]="grupoCompactavel()" [attr.aria-expanded]="expandido()"
        (click)="expandido.update(valor => !valor)">
        {{ expandido() ? 'Mostrar menos indicadores' : 'Ver todos os indicadores' }}
        <i-tabler name="chevron-right" aria-hidden="true" />
      </button>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; container-type: inline-size; }
    dl { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin: 0; }
    dl.diretorio { grid-template-columns: repeat(6, minmax(0, 1fr)); }
    dl > div { min-width: 0; padding: 11px 13px; box-shadow: inset -1px 0 var(--admin-border); }
    dl > div:last-child { box-shadow: none; }
    dt, small { display: block; color: var(--admin-text-secondary); font-size: .77rem; }
    dd { margin: 2px 0 0; overflow-wrap: anywhere; }
    strong { font-size: 1.12rem; line-height: 1.3; font-variant-numeric: tabular-nums; font-weight: 750; }
    small { margin-top: 2px; }
    button { display: none; }
    @container (max-width: 900px) {
      dl.diretorio { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      dl.diretorio > div { box-shadow: inset -1px -1px var(--admin-border); }
    }
    @container (max-width: 650px) {
      dl { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      dl > div { box-shadow: inset -1px -1px var(--admin-border); }
    }
    @media (max-width: 760px) {
      dl.diretorio { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      dl > div, dl > div:last-child { box-shadow: inset -1px -1px var(--admin-border); }
      .recolhido .indicador-secundario { display: none; }
      button { display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 42px;
        padding: 6px 12px; border: none; border-radius: 0 0 8px 8px; background: var(--admin-surface);
        color: var(--admin-link); font: inherit; font-size: .8rem; font-weight: 650; cursor: pointer; }
      button:hover { background: var(--admin-background); }
      button:focus-visible { outline-offset: -2px; }
      i-tabler { display: block; width: 16px; height: 16px; transform: rotate(90deg); }
      button[aria-expanded="true"] i-tabler { transform: rotate(-90deg); }
    }
  `,
})
export class V2Indicadores {
  readonly itens = input.required<readonly IndicadorV2[]>();
  readonly grupoCompactavel = input('');
  protected readonly expandido = signal(false);
  protected numerico(valor: string | number): valor is number { return typeof valor === 'number'; }
}

@Component({
  selector: 'app-v2-progresso',
  template: `
    <div><strong>{{ percentual() }}%</strong><span>{{ concluidos() }} de {{ aplicaveis() }} critérios concluídos</span></div>
    <progress max="100" [value]="percentual()" aria-label="Configuração efetiva"></progress>
  `,
  styles: `
    :host { display: block; margin: 8px 0 12px; }
    div { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 3px 10px; margin-bottom: 5px; }
    strong { color: var(--admin-link); font-variant-numeric: tabular-nums; }
    span { color: var(--admin-text-secondary); font-size: .8rem; }
    progress {
      appearance: none;
      display: block;
      width: 100%;
      height: 8px;
      overflow: hidden;
      border: 0;
      border-radius: 4px;
      background: var(--admin-border);
    }
    progress::-webkit-progress-bar { background: var(--admin-border); }
    progress::-webkit-progress-value { border-radius: 4px; background: var(--admin-primary); }
    progress::-moz-progress-bar { border-radius: 4px; background: var(--admin-primary); }
  `,
})
export class V2Progresso {
  readonly percentual = input.required<number>();
  readonly concluidos = input.required<number>();
  readonly aplicaveis = input.required<number>();
}
