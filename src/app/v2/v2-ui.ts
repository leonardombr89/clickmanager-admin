import { NgTemplateOutlet } from '@angular/common';
import { Component, input, output, TemplateRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { DesignSystemIconsModule } from '../shared/design-system-icons.module';

@Component({
  selector: 'app-v2-estado',
  imports: [DesignSystemIconsModule],
  template: `
    <div [attr.role]="erro() ? 'alert' : 'status'">
      <i-tabler [name]="erro() ? 'alert-circle' : 'info-circle'" aria-hidden="true" />
      <div><strong>{{ titulo() }}</strong>@if (descricao()) { <p>{{ descricao() }}</p> }</div>
      @if (repetir()) { <button type="button" (click)="tentativa.emit()">Tentar novamente</button> }
    </div>
  `,
  styles: `
    :host { display: block; }
    div { min-width: 0; }
    :host > div { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; padding: 20px; }
    i-tabler { width: 18px; height: 18px; color: var(--admin-primary); }
    [role="alert"] i-tabler { color: var(--admin-danger); }
    strong { font-size: .9rem; }
    p { margin: 3px 0 0; color: var(--admin-text-secondary); font-size: .82rem; }
    button { padding: 6px 10px; border: 1px solid var(--admin-border); border-radius: 6px; background: var(--admin-surface); color: var(--admin-link); }
  `,
})
export class V2Estado {
  readonly titulo = input.required<string>();
  readonly descricao = input('');
  readonly erro = input(false);
  readonly repetir = input(false);
  readonly tentativa = output<void>();
}

export function mensagemErro(status?: number): string {
  switch (status) {
    case 400: return 'A solicitação contém parâmetros inválidos.';
    case 401: return 'Sua sessão não está disponível. Entre novamente.';
    case 403: return 'Sua conta não tem acesso a este recurso.';
    case 404: return 'A empresa não foi encontrada.';
    case 0: return 'Verifique sua conexão e tente novamente.';
    default: return 'Não foi possível consultar os dados agora.';
  }
}

@Component({
  selector: 'app-v2-busca',
  imports: [FormsModule, DesignSystemIconsModule],
  template: `
    <form (ngSubmit)="enviar.emit(campo.value)">
      <label>
        <i-tabler name="search" aria-hidden="true" />
        <input #campo type="search" aria-label="Buscar empresa" [value]="valor()" [placeholder]="placeholder()">
      </label>
      <button type="submit">Buscar</button>
    </form>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    form { display: flex; gap: 8px; }
    label { flex: 1; min-width: 0; position: relative; }
    i-tabler { position: absolute; inset: 11px auto auto 10px; width: 17px; height: 17px; color: var(--admin-text-secondary); pointer-events: none; }
    input, button { min-height: 39px; border: 1px solid var(--admin-input-border); border-radius: 7px; background: var(--admin-surface); font: inherit; }
    input { width: 100%; padding: 7px 10px 7px 34px; color: var(--admin-text); }
    button { padding: 7px 14px; color: var(--admin-link); cursor: pointer; font-weight: 600; }
    button:hover { background: var(--admin-background); }
  `,
})
export class V2Busca {
  readonly valor = input('');
  readonly placeholder = input('Nome, CNPJ, contato, cidade ou plano');
  readonly enviar = output<string>();
}

export interface ColunaV2 { key: string; label: string }

function paginacaoPtBr(): MatPaginatorIntl {
  const rotulos = new MatPaginatorIntl();
  rotulos.itemsPerPageLabel = 'Itens por página';
  rotulos.firstPageLabel = 'Primeira página';
  rotulos.previousPageLabel = 'Página anterior';
  rotulos.nextPageLabel = 'Próxima página';
  rotulos.lastPageLabel = 'Última página';
  rotulos.getRangeLabel = (pagina, tamanho, total) => pagina * tamanho >= total ? `0 de ${total}` :
    `${pagina * tamanho + 1}–${Math.min((pagina + 1) * tamanho, total)} de ${total}`;
  return rotulos;
}

@Component({
  selector: 'app-v2-tabela',
  imports: [NgTemplateOutlet, MatPaginatorModule],
  providers: [{ provide: MatPaginatorIntl, useFactory: paginacaoPtBr }],
  template: `
    <table aria-label="Diretório de empresas" role="table">
      <thead role="rowgroup">
        <tr role="row">@for (coluna of colunas(); track coluna.key) { <th scope="col" role="columnheader">{{ coluna.label }}</th> }</tr>
      </thead>
      <tbody role="rowgroup">
        @for (linha of linhas(); track linha.id) {
          <tr role="row">
            @for (coluna of colunas(); track coluna.key) {
              <td role="cell">
                <span class="rotulo" aria-hidden="true">{{ coluna.label }}</span>
                <ng-container [ngTemplateOutlet]="celula()" [ngTemplateOutletContext]="{ $implicit: linha, coluna: coluna.key }" />
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
    <mat-paginator aria-label="Paginação de empresas" [length]="total()" [pageIndex]="pagina()"
      [pageSize]="tamanho()" [pageSizeOptions]="tamanhos()" showFirstLastButtons
      (page)="paginar.emit($event)" />
  `,
  styles: `
    :host { display: block; min-width: 0; }
    table { border-collapse: collapse; table-layout: fixed; width: 100%; text-align: left; }
    th, td { padding: 10px 12px; border-bottom: 1px solid var(--admin-border); overflow-wrap: anywhere; }
    th { background: var(--admin-background); color: var(--admin-text-secondary); font-size: .73rem; font-weight: 700; }
    td { font-size: .82rem; }
    th:first-child { width: 29%; }
    th:last-child { width: 90px; }
    tbody tr:hover { background: var(--admin-background); }
    .rotulo { display: none; }
    @media (max-width: 760px) {
      table, tbody { display: block; }
      thead { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
      tr { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid var(--admin-border); padding: 8px 12px; }
      td { border: 0; padding: 5px 4px; min-width: 0; }
      td:first-child { grid-column: 1 / -1; }
      .rotulo { display: block; color: var(--admin-text-secondary); font-size: .69rem; }
      td:first-child .rotulo { display: none; }
    }
  `,
})
export class V2Tabela<T extends { id: number }> {
  readonly colunas = input.required<readonly ColunaV2[]>();
  readonly linhas = input.required<T[]>();
  readonly celula = input.required<TemplateRef<{ $implicit: T; coluna: string }>>();
  readonly total = input.required<number>();
  readonly pagina = input.required<number>();
  readonly tamanho = input.required<number>();
  readonly tamanhos = input.required<number[]>();
  readonly paginar = output<PageEvent>();
}

@Component({
  selector: 'app-v2-secao',
  template: `<section><h2>{{ titulo() }}</h2><div class="corpo"><ng-content /></div></section>`,
  styles: `
    :host { display: block; min-width: 0; }
    section { height: 100%; border: 1px solid var(--admin-border); border-radius: 9px; background: var(--admin-surface); overflow-wrap: anywhere; }
    h2 { margin: 0; padding: 12px 14px; border-bottom: 1px solid var(--admin-border); font-size: .9rem; font-weight: 700; }
    .corpo { padding: 13px 14px; }
  `,
})
export class V2Secao {
  readonly titulo = input.required<string>();
}

@Component({
  selector: 'app-v2-badge',
  template: `<span [class]="tom()">{{ texto() }}</span>`,
  styles: `
    span { display: inline-block; max-width: 100%; padding: 2px 7px; border-radius: 5px; background: var(--admin-background); color: var(--admin-text-secondary); font-size: .73rem; font-weight: 600; overflow-wrap: anywhere; }
    .positivo { background: #ecfdf3; color: #166534; }
    .atencao { background: #fff7e6; color: #854d0e; }
  `,
})
export class V2Badge {
  readonly texto = input.required<string>();
  readonly tom = input<'neutro' | 'positivo' | 'atencao'>('neutro');
}
