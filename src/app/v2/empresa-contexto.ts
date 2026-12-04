import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, combineLatest, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { EmpresaDetalhe, idEmpresa } from './empresa.model';
import { carregar, EmpresasApi, Recurso } from './empresas.api';

@Injectable()
export class EmpresaContexto {
  private readonly rota = inject(ActivatedRoute);
  private readonly api = inject(EmpresasApi);
  private readonly revisao = new BehaviorSubject<void>(undefined);
  private readonly ids = this.rota.paramMap.pipe(map(params => idEmpresa(params.get('empresaId'))), distinctUntilChanged());
  readonly id = toSignal(this.ids, { initialValue: idEmpresa(this.rota.snapshot.paramMap.get('empresaId')) });
  readonly detalhe = toSignal(combineLatest([this.ids, this.revisao]).pipe(
    switchMap(([id]) => id === null
      ? of<Recurso<EmpresaDetalhe>>({ estado: 'erro', status: 404 })
      : carregar(this.api.detalhe(id))),
  ), { initialValue: { estado: 'carregando' } as const });

  repetir(): void { this.revisao.next(); }
}
