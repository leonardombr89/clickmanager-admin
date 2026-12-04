# Design System do Admin

## Deep Teal

A classe `html.deep_teal_theme` define os papéis administrativos. Use variáveis CSS na interface, overrides públicos do Material para seus componentes e as utilidades conectadas aos tokens já existentes. O modo escuro opcional do template mantém seus overrides. Preserve a tipografia oficial Plus Jakarta Sans do tema e a marca atual. A folha base também tem fallback Roboto, Helvetica Neue e sans-serif. [Deep Teal](../../src/assets/scss/theme-variables/_deep-teal.scss) · [Tipografia SCSS](../../src/assets/scss/_variables.scss) · [CSS base](../../src/styles.scss) · [Tailwind e Spartan](../../src/styles/company.css)

| Papel | Token | Referência no tema claro |
|---|---|---|
| Menu global | `--admin-shell` | `#102F35` |
| Seleção global | `--admin-shell-selected` | `#1C454C` |
| Menu contextual | `--admin-company-shell` | `#24545B` |
| Seleção contextual | `--admin-company-selected` | `#326970` |
| Destaque ativo | `--admin-accent` | `#2DD4BF` |
| Primária | `--admin-primary` | `#0F766E` |
| Fundo | `--admin-background` | `#F5F9FA` |
| Superfície | `--admin-surface` | `#FFFFFF` |
| Borda | `--admin-border` | `#DCE7E9` |

`--admin-text-secondary` serve para informação secundária, `--admin-input-border` para borda de controles, `--admin-link` para links e `--admin-danger` para erro. Nos controles Material, use os papéis da variante existente e `.admin-destructive` onde o componente já adota essa variante. O tema mapeia Material M3 por `mat.theme-overrides` e overrides por componente. Tailwind/Spartan recebem papéis como `--primary`, `--surface`, `--border`, `--ring` e `--destructive`. Use `V2Badge` para tons neutro, positivo e atenção, sempre com texto explícito. [Tema e integrações](../../src/assets/scss/theme-variables/_deep-teal.scss) · [Badges](../../src/app/v2/v2-ui.ts)

Use a escala e densidade da tela vizinha. As seções V2 usam borda de 1 px, raio de 9 px, cabeçalhos compactos e 14 px entre seções contextuais. Controles e badges usam raios menores conforme o componente. A faixa de indicadores reúne os valores em uma superfície. Preserve alinhamento e altura natural. Use ícones Tabler registrados pelo Admin e deixe os decorativos fora da árvore acessível. [Seções](../../src/app/v2/empresa-secoes.scss) · [Registro e validação Tabler](../admin-tabler-icons.md)

## Composição

- Diretório. Título compacto, indicadores respaldados pelo contrato, pesquisa explícita, painel lateral para filtros, lista e paginação. Carregamento, vazio e erro têm texto próprio. O link do nome mantém Enter, nova aba e foco visível. Cliques em controles e seleção de texto não abrem a linha.
- Contexto. Identificação no shell, título da página, indicadores quando úteis e blocos por assunto. Use `dl` para campos informativos e largura maior para texto longo. Em leitura, mantenha o valor disponível para seleção.
- Formulário. Use o padrão Material já aplicado pela área. Associe rótulos e erros, diferencie envio de erro e mantenha ação sensível identificada. Reutilize os componentes e fluxos do [catálogo](componentes.md).
- Feedback. Mostre progresso de configuração com percentual, contagem e `progress` nativo. Mostre erro local com nova tentativa quando aplicável e preserve feedback após ação. Toda métrica, estado, ação e rótulo precisa de finalidade na operação.
- Referências de design externas ajudam na hierarquia, densidade, texto, foco e revisão visual. Preserve o tema, a marca, os ícones, o shell e os contratos quando aplicar essas referências.

## Responsividade e acessibilidade

O shell muda para gaveta até 900 px. Diretório e tabela compactam a partir de 760 px para baixo. A faixa usa largura disponível para mudar de seis para três colunas no diretório a até 900 px de contêiner e de quatro para duas na visão contextual a até 650 px. O diretório compacto usa duas colunas. As seções contextuais passam para uma coluna a até 690 px de contêiner e os campos usam duas colunas a até 440 px. O shell ainda compacta elementos da conta a até 480 px. [Shell](../../src/app/v2/v2-shell.component.scss) · [Tabela](../../src/app/v2/v2-ui.ts) · [Indicadores](../../src/app/v2/v2-indicadores.ts) · [Seções](../../src/app/v2/empresa-secoes.scss)

Confira a largura útil com menu expandido e recolhido, zoom, teclado, toque, foco restaurado, Escape, barras de rolagem e textos longos. Mantenha ativos os controles essenciais em todos os tamanhos e deixe áreas de toque proporcionais. A abertura deve funcionar por controles acessíveis sem depender de hover, gesto exclusivo ou cor. Use o foco visível das superfícies claras, os estilos do shell escuro e `prefers-reduced-motion` onde há movimento. A validação visual guiada fica em [Validação](validacao.md).

[Evolução da identidade](../admin-v2/admin-identidade-visual-recorte-1-0.md) · [Composição e evidências 1.1.2](../admin-v2/admin-v2-acabamento-recorte-1-1-2.md)
