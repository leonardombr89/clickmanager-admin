import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { MaterialModule } from '../../material.module';
import { AuthService } from '../../services/auth.service';
import { PasswordVisibilityComponent } from '../../ui/password-visibility';

@Component({
  standalone: true,
  imports: [AsyncPipe, DatePipe, MaterialModule, ReactiveFormsModule, PasswordVisibilityComponent],
  templateUrl: './minha-conta.component.html',
  styleUrl: './administradores.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class MinhaContaComponent {
  readonly auth = inject(AuthService);
  readonly obrigatoria = inject(ActivatedRoute).snapshot.data['trocaObrigatoria'] === true;
  readonly form = inject(NonNullableFormBuilder).group({
    senhaAtual: ['', Validators.required],
    novaSenha: ['', Validators.required],
    confirmacao: ['', Validators.required],
  });
  enviando = false;
  erro = '';

  salvar(): void {
    if (this.enviando) return;
    const { senhaAtual, novaSenha, confirmacao } = this.form.getRawValue();
    const tamanho = Array.from(novaSenha).length;
    if (this.form.invalid || tamanho < 15 || tamanho > 128 || !novaSenha.trim() || novaSenha !== confirmacao) {
      this.erro = 'Informe a senha atual e confirme uma nova senha de 15 a 128 caracteres.';
      return;
    }
    this.erro = '';
    this.enviando = true;
    this.auth.trocarSenha(senhaAtual, novaSenha).pipe(finalize(() => this.enviando = false)).subscribe({
      error: erro => this.erro = erro?.userMessage || 'Não foi possível alterar a senha.',
    });
  }
}
