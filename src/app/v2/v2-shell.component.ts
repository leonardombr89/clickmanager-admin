import { AsyncPipe } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { DesignSystemIconsModule } from '../shared/design-system-icons.module';

@Component({
  selector: 'app-v2-shell',
  imports: [AsyncPipe, MatMenuModule, MatSidenavModule, RouterLink, RouterLinkActive, RouterOutlet, DesignSystemIconsModule],
  templateUrl: './v2-shell.component.html',
  styleUrl: './v2-shell.component.scss',
})
export class V2ShellComponent {
  protected readonly auth = inject(AuthService);
  private readonly breakpoint = toSignal(inject(BreakpointObserver).observe('(max-width: 900px)'));
  protected readonly mobile = computed(() => this.breakpoint()?.matches ?? false);
  protected readonly compact = signal(false);
  protected readonly drawer = signal(false);
  protected readonly grupos = [
    { nome: 'Plataforma', itens: [
      { label: 'Empresas', rota: '/v2/empresas', icon: 'building' },
      { label: 'Dashboard', rota: '/dashboard', icon: 'layout-dashboard' },
      { label: 'Leads', rota: '/leads', icon: 'mail' },
      { label: 'Adoção', rota: '/adocao', icon: 'chart-funnel' },
      { label: 'Chamados', rota: '/chamados', icon: 'lifebuoy' },
      { label: 'Atividades', rota: '/atividades', icon: 'timeline' },
    ] },
    { nome: 'Comercial', itens: [
      { label: 'Planos', rota: '/planos', icon: 'credit-card' },
      { label: 'Cupons e benefícios', rota: '/cupons', icon: 'ticket' },
      { label: 'Pagamentos', rota: '/pagamentos', icon: 'receipt-2' },
    ] },
    { nome: 'Administração', itens: [
      { label: 'Administradores', rota: '/administradores', icon: 'users' },
      { label: 'Notificações', rota: '/notificacoes', icon: 'bell-ringing' },
      { label: 'Configurações', rota: '/configuracoes', icon: 'adjustments-cog' },
    ] },
    { nome: 'Ferramentas', itens: [
      { label: 'Landing Analytics', rota: '/landing-acessos', icon: 'world-www' },
      { label: 'Onboarding', rota: '/onboarding/catalogo', icon: 'sparkles' },
      { label: 'Demo SmartCalc', rota: '/demo-smartcalc', icon: 'chart-bar' },
    ] },
  ];

  protected alternarMenu(): void {
    if (this.mobile()) this.drawer.update(aberto => !aberto);
    else this.compact.update(recolhido => !recolhido);
  }
}
