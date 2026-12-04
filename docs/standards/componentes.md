# Catálogo de componentes do Admin

## Leitura e diretórios do V2

Importe as classes standalone no consumidor. Os seletores abaixo correspondem à implementação.

| Componente e fonte | API e exemplo | Uso e cuidados |
|---|---|---|
| [`V2Tabela`](../../src/app/v2/v2-ui.ts), `app-v2-tabela` | `linhas`, `colunas`, `celula`, `total`, `pagina`, `tamanho`, `tamanhos`, saída `paginar: PageEvent`. [Exemplo completo](../../src/app/v2/diretorio.component.html) | Listagem paginada com célula projetada e `id` numérico. Hoje traz rótulos de empresas e chevron. Verifique adaptação dos rótulos antes de usar em outro domínio. Preserve semântica, etiquetas mobile e link único com `data-v2-linha` quando houver destino. Use outra composição para dados de leitura sem listagem. |
| [`V2Busca`](../../src/app/v2/v2-ui.ts), `app-v2-busca` | `valor`, `placeholder`, saída `enviar: string`. [Diretório](../../src/app/v2/diretorio.component.html) · [Seletor](../../src/app/v2/trocar-empresa.component.ts) | Busca submetida explicitamente, inclusive por Enter. A variante `.busca-diretorio` compacta no celular. O rótulo atual é de empresa, e deve ser avaliado para outras entidades. Evite usar para pesquisa reativa a cada tecla. |
| [`V2Secao`](../../src/app/v2/v2-ui.ts), `app-v2-secao` | `titulo` e conteúdo projetado. Exemplo `<app-v2-secao titulo="Contato"><dl>…</dl></app-v2-secao>`. | Blocos informativos ou afins. Deixe altura natural e ordem coerente de títulos. Para um campo isolado, prefira agrupá-lo com dados relacionados. |
| [`V2Badge`](../../src/app/v2/v2-ui.ts), `app-v2-badge` | `texto`, `tom` com `neutro`, `positivo` ou `atencao`. Exemplo `<app-v2-badge texto="Concluído" tom="positivo" />`. | Estado textual curto. Permita quebra e preserve a distinção pelo texto. Para ações, use link ou botão acessível. |
| [`V2Estado`](../../src/app/v2/v2-ui.ts), `app-v2-estado` | `titulo`, `descricao`, `erro`, `repetir`, saída `tentativa`. [Exemplo](../../src/app/v2/diretorio.component.html) | Loading, vazio ou erro de um recurso em linha. O componente expõe `status` ou `alert`. Mostre retry só quando aplicável. Erros específicos de campo ficam no formulário. |
| [`V2Indicadores`](../../src/app/v2/v2-indicadores.ts), `app-v2-indicadores` | `itens` com `label`, `valor`, `detalhe?`, `essencial?`. `grupoCompactavel` recebe ID único quando houver expansão. [Exemplo](../../src/app/v2/diretorio.component.html) | Resumo compacto de dados contratados. A expansão é local e expõe `aria-controls` e `aria-expanded`. Para áreas sem métricas disponíveis, use seções informativas. |
| [`V2Progresso`](../../src/app/v2/v2-indicadores.ts), `app-v2-progresso` | `percentual`, `concluidos`, `aplicaveis`. [Exemplo](../../src/app/v2/empresa-adocao.component.html) | Progresso conhecido de configuração efetiva. A barra tem rótulo acessível de configuração e contagem textual. Mostre indisponibilidade em texto se não houver medida aplicável. |

## Navegação, dialogs e formulários

| Componente e fonte | API e exemplo | Uso e cuidados |
|---|---|---|
| [`V2ShellComponent`](../../src/app/v2/v2-shell.component.ts), `app-v2-shell` | Renderizado pelo router, sem I/O público de componente. [Uso](../../src/app/v2/v2.routes.ts) | Navegação híbrida, conta e contexto. Ao adicionar uma rota autorizada, preserve o link ativo, a preferência global e a gaveta única. Para páginas legadas, mantenha seu shell. |
| [`PainelLateral` e `PainelLateralComponent`](../../src/app/v2/painel-lateral.ts), `app-v2-painel-lateral` | `abrir<T,D,R>(conteudo, config)` devolve `MatDialogRef`. Componente aceita `titulo`, corpo projetado e rodapé `[painel-rodape]`. [Filtro](../../src/app/v2/filtros-dialog.component.ts) · [Chamada](../../src/app/v2/diretorio.component.ts) | Filtros e interações com corpo rolável, cabeçalho e rodapé ancorados. O painel tem largura máxima de 400 px, usa `visualViewport` quando disponível e restaura foco. Para confirmação curta, prefira dialog. |
| [`TrocarEmpresaComponent`](../../src/app/v2/trocar-empresa.component.ts), `app-v2-trocar-empresa` | Dialog recebe o ID atual via `MAT_DIALOG_DATA` e fecha com novo ID ou sem seleção. [Uso pelo shell](../../src/app/v2/v2-shell.component.ts) | Troca de contexto preservando rota e consulta pelo shell. Mostra estado atual desativado, pagina e retorna o foco ao acionador. Para escolher uma empresa sem trocar o contexto, avalie uma interação específica do domínio. |
| [`AdminDialogComponent`](../../src/app/pages/administradores/admin-dialog.component.ts) | Chamado por `MatDialog` com `AdminAcao`. Fechamento bem-sucedido informa `emailAlterado`. [Uso](../../src/app/pages/administradores/administradores.component.ts) · [Formulário](../../src/app/pages/administradores/admin-dialog.component.html) | Referência de formulário reativo em dialog, rótulos, erros, envio e validação específica. O componente serve às contas do Admin. Inspecione a política do novo domínio antes de adaptar o fluxo. |
| [`ConfirmDialogComponent`](../../src/app/components/dialog/confirm-dialog/confirm-dialog.component.ts), `app-confirm-dialog` | `MatDialog.open(ConfirmDialogComponent, { data: { message: 'Revise a alteração antes de confirmar.' } })`. Aceita `title`, `confirmText`, `cancelText`, `confirmColor`. Fecha com booleano explícito ou sem valor no descarte. | Confirmação simples. Valide resultado `true` antes de agir. Identifique alvo e efeito. Operações com reautenticação, motivo ou campos precisam do fluxo próprio. |
| [`ToastrService`](../../src/app/services/toastr.service.ts) | `success`, `error`, `warning`, `info` recebem mensagem e título opcional. Exemplo `toastr.success('Alteração salva.')`. | Feedback breve com `MatSnackBar` e Fechar. Use alerta persistente ou erro associado ao campo para informação que precisa permanecer. |

Use `ReactiveFormsModule` com controles tipados e `Validators` em formulários compatíveis. O filtro V2 usa um formulário temporário com `ngModel` e sinais. Ele aplica o valor apenas ao confirmar. Validação no frontend orienta a pessoa e complementa a validação e a autorização do Backend.

## Formatação

[Formatadores V2](../../src/app/v2/formato-empresa.ts) e [testes](../../src/app/v2/formato-empresa.spec.ts) preservam os valores originais e resolvem a interface em português brasileiro.

- `precoDeTabela(11990, 'BRL')` apresenta R$ 119,90. Respeita o código recebido, mantém zero, lida com ausência e códigos desconhecidos e não converte moeda.
- `telefoneFormatado('31999990000')` apresenta (31) 99999-0000. Preserva `+55` reconhecido e retorna formatos internacionais ou desconhecidos como recebidos.
- `cnpjFormatado('12345678000195')` usa a máscara após validação do número. Valores existentes com pontuação, números inválidos e formatos desconhecidos permanecem como recebidos.
- `rotulo` mapeia os estados de exibição do domínio e usa o texto de fallback para códigos desconhecidos. `rotulosCriterios` e `progressoDosCriterios` descrevem critérios efetivos de Adoção. [Rótulos](../../src/app/v2/empresa.model.ts)
- `DatePipe` e `formatDate` usam `pt-BR` nos formatos `dd/MM/yyyy` e `dd/MM/yyyy HH:mm`. Preserve a distinção entre data civil e instante. Mostre ausência de forma explícita. Use quebra de texto em nomes, endereços e e-mails. [Exemplo](../../src/app/v2/empresa-perfil.component.html)
