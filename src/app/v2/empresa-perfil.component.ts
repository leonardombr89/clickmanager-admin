import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EmpresaContexto } from './empresa-contexto';
import { assinaturas, ativacao, cadastro, onboarding, recencia, rotulo, tipos } from './empresa.model';
import { V2Secao } from './v2-ui';

@Component({
  selector: 'app-v2-empresa-perfil',
  imports: [V2Secao, DatePipe, CurrencyPipe, RouterLink],
  templateUrl: './empresa-perfil.component.html',
  styleUrl: './empresa-secoes.scss',
})
export class EmpresaPerfilComponent {
  protected readonly contexto = inject(EmpresaContexto);
  protected readonly cadastral = inject(ActivatedRoute).snapshot.data['cadastral'] === true;
  protected readonly rotulo = rotulo;
  protected readonly tipos = tipos;
  protected readonly cadastro = cadastro;
  protected readonly assinaturas = assinaturas;
  protected readonly onboarding = onboarding;
  protected readonly ativacao = ativacao;
  protected readonly recencia = recencia;
  protected readonly periodos = {
    MENSAL: 'Mensal', TRIMESTRAL: 'Trimestral', SEMESTRAL: 'Semestral', ANUAL: 'Anual',
  };
}
