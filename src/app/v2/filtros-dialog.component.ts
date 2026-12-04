import { KeyValuePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { dimensoesFiltro, ChaveFiltro, Filtros } from './empresa.model';

@Component({
  selector: 'app-v2-filtros-dialog',
  imports: [FormsModule, KeyValuePipe, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Filtros de empresas</h2>
    <form (ngSubmit)="dialog.close(filtros())">
      <mat-dialog-content class="campos">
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
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="filtros.set({})">Limpar</button>
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit">Aplicar filtros</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    .campos { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr)); gap: 14px; }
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
