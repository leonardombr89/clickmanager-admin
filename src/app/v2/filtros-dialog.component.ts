import { KeyValuePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { PainelLateralComponent } from './painel-lateral';
import { dimensoesFiltro, ChaveFiltro, Filtros } from './empresa.model';

@Component({
  selector: 'app-v2-filtros-dialog',
  imports: [FormsModule, KeyValuePipe, PainelLateralComponent, MatButtonModule],
  template: `
    <app-v2-painel-lateral titulo="Filtros de empresas">
      <form id="v2-form-filtros" class="campos" (ngSubmit)="dialog.close(filtros())">
        @for (filtro of opcoes; track filtro.chave) {
          <label>
            {{ filtro.label }}
            <select [ngModel]="filtros()[filtro.chave] || ''" [name]="filtro.chave" [attr.name]="filtro.chave"
              (ngModelChange)="alterar(filtro.chave, $event)"
              [disabled]="filtro.chave === 'situacaoAssinatura' && filtros().semAssinatura === 'true'">
              <option value="">Todas</option>
              @for (opcao of filtro.opcoes | keyvalue; track opcao.key) {
                <option [value]="opcao.key">{{ opcao.value }}</option>
              }
            </select>
          </label>
        }
      </form>
      <div painel-rodape class="acoes">
        <button mat-button type="button" (click)="filtros.set({})">Limpar</button>
        <button mat-flat-button type="submit" form="v2-form-filtros">Aplicar filtros</button>
      </div>
    </app-v2-painel-lateral>
  `,
  styles: `
    :host { display: block; height: 100%; }
    .campos { display: grid; gap: 14px; }
    .acoes { display: flex; flex-wrap: wrap; justify-content: end; gap: 8px; }
    .acoes button { min-height: 44px; }
    label { display: grid; gap: 5px; font-size: .83rem; font-weight: 600; }
    select { min-height: 38px; width: 100%; border: 1px solid var(--admin-input-border); border-radius: 6px; padding-inline: 8px; color: var(--admin-text); background: var(--admin-surface); font: inherit; }
  `,
})
export class FiltrosDialogComponent {
  protected readonly dialog = inject(MatDialogRef<FiltrosDialogComponent, Filtros>);
  protected readonly filtros = signal({ ...inject<Filtros>(MAT_DIALOG_DATA) });
  protected readonly opcoes = dimensoesFiltro;

  protected alterar(chave: ChaveFiltro, valor: string): void {
    this.filtros.update(atuais => {
      const novos = { ...atuais };
      if (valor) novos[chave] = valor;
      else delete novos[chave];
      if (novos.semAssinatura === 'true') delete novos.situacaoAssinatura;
      return novos;
    });
  }
}
