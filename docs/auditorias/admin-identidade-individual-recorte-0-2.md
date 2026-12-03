# ClickManager Admin · Recorte 0.2

**03/12/2026 · Identidade administrativa individual**

## Baseline e alcance

A entrega parte da [auditoria Admin V2](admin-v2-auditoria-completa.md), do [Recorte 0.1](admin-seguranca-critica-recorte-0-1.md) e do [Recorte 0.1.1](admin-seguranca-complementar-recorte-0-1-1.md). Todos os repositórios estavam em `fix/admin-seguranca-complementar-0-1-1`.

| Repositório | SHA inicial | Arquivos locais anteriores |
|---|---|---|
| Backend | `3f2097b61d9d72f77ac7e72577c89749c8c40299` | `docs/README.md`, dois arquivos em `docs/audits`, um em `docs/performance` e um script em `scripts/performance` |
| Admin | `1c611b19212e2c5b9694d0393638ed44da7623b2` | Relatório da auditoria V2 fora do índice |
| App | `d2a0d277f976502a146268495017292c3d79ec10` | Nenhum |

O Admin anterior entrava com identidade de ambiente e gerava JWT vinculado ao nome configurado, sem versão de sessão nem validação de conta persistida. O logout era local. Métodos Angular de refresh, registro e recuperação existiam sem endpoints de produção correspondentes. O novo login usa o e-mail da conta persistida. A autoridade plena de plataforma continua `ROLE_ADMIN_MODULE`, com identidade separada do tenant e das permissões empresariais.

## Arquitetura e política de segurança

A migration [158](../../../clickmanager-backend/src/main/resources/db/changelog/158-admin-identidade-individual.yaml) adiciona `admin_usuario`, uma linha de controle e a tabela de tentativas. O modelo tem ID estável, e-mail normalizado único, nome, hash, situação, indicadores e versões de segurança e concorrência, e datas operacionais. `AdminIdentidades` administra as contas. `AdminAuthService` coordena autenticação e último acesso. `AdminPrincipal` leva ID, nome e e-mail às operações autenticadas. O alvo vem da rota e o ator vem do principal. O [documento do módulo](../../../clickmanager-backend/docs/platform/administracao.md#identidade-administrativa-individual) detalha fronteiras e responsabilidades.

O encoder administrativo Spring Security PBKDF2 v5.8 usa salt de 16 bytes e 310.000 iterações. A política aceita 15 a 128 caracteres Unicode sem aplicar trim ou truncamento. O limite de 72 bytes do BCrypt empresarial impediria o suporte a frases Unicode longas. Tentativas contra e-mails inexistentes executam comparação com hash simulado. Senha incorreta, conta inativa e endereço inexistente recebem a mesma resposta de login. As requisições e respostas sensíveis também ocultam credenciais nas representações `toString`.

| Evento | Resultado na sessão |
|---|---|
| Login bem-sucedido | JWT com emissor e tipo administrativos individuais, ID estável, emissão, expiração, versão e indicador temporário |
| Senha inicial ou redefinida | Token de até 15 minutos, limitado a `me`, troca e logout. A sessão plena usa a validade administrativa configurada |
| Consulta protegida | O filtro confronta identidade, versão, situação ativa e estado obrigatório com o banco |
| Troca própria ou redefinição | Atualiza o hash e invalida todas as sessões da conta. A troca própria encerra a obrigação e pede novo login |
| Edição de e-mail | Confirmação e senha do operador. A alteração normalizada do identificador invalida todas as sessões. Edição só de nome preserva a sessão |
| Desativação ou reativação | Ambas mudam a versão em transição efetiva. Reativar exige novo login e não restaura tokens antigos |
| Logout | Revoga todas as sessões do operador. A interface Minha conta explicita esse alcance |
| Expiração ou token legado | A próxima validação rejeita o token. O Admin limpa sua sessão em 401 da API confiável |

Bootstrap e mudanças de situação serializam operações na linha de controle via `SELECT … FOR UPDATE` no PostgreSQL. O código usa locks em ordem de ID para atores e alvos e revalida o ator após obter os locks. No caso de dois ativos desativando um ao outro, a transação seguinte encontra o próprio ator desativado e é rejeitada. A unicidade do e-mail normalizado é garantida pela constraint. A colisão concorrente é tratada como 409.

As tentativas do login usam janelas persistidas de um minuto. O Backend limita primeiro pela origem e depois pela identidade normalizada, com 30 e 8 tentativas por grupo, respectivamente, e teto global de 240 para admissões. As duas dimensões têm 4.096 grupos cada, o que limita o número de chaves por janela e pode compartilhar cota temporária entre contas ou origens. Registros antigos são limpos durante o tráfego. O servlet fornece a origem. Confirme proxy confiável e limite no ingress antes da exposição pública, especialmente quando muitas pessoas compartilham o mesmo endereço. Redis e refresh token ficaram fora do modelo.

## Contratos

| Método e rota | Finalidade e regra |
|---|---|
| POST `/admin/auth/login` | `email` e `password`. Retorna bearer e `conta` |
| GET `/api/admin/auth/me` | Conta autenticada, inclusive com troca pendente |
| PUT `/api/admin/auth/senha` | Senha atual e nova, sem ID de alvo. Revoga sessões |
| POST `/api/admin/auth/logout` | Revoga todas as sessões da identidade |
| GET `/api/admin/usuarios` | Busca por nome ou e-mail, situação e página. Tamanho limitado a 100 |
| GET `/api/admin/usuarios/{id}` | Consulta identificação e estado públicos da conta |
| POST `/api/admin/usuarios` | Nome, e-mail, senha inicial e ativo opcional |
| PUT `/api/admin/usuarios/{id}` | Nome e e-mail. Alterar o e-mail requer confirmação e senha do operador |
| PATCH `/api/admin/usuarios/{id}/ativo` | Confirmação explícita, revogação e proteção de autodesativação e último ativo |
| PUT `/api/admin/usuarios/{id}/senha` | Confirmação, senha do operador e nova senha temporária para outra conta |

A conta HTTP expõe ID, nome, e-mail, situação, datas e troca obrigatória. Senhas, hashes e contadores de segurança ficam fora das respostas. A separação entre JWT empresarial e administrativo foi exercitada com os filtros Spring reais em ambas as direções. A política Angular de origem, caminho e redirect continua a do Recorte 0.1. A mudança no tratamento de 401 somente limpa a sessão cujo token originou a requisição.

## Interface e evidências

O login existente passou a pedir e-mail. `AdministradoresComponent` oferece filtros, tabela e páginas. `AdminDialogComponent` separa cadastro, edição, situação e redefinição. `MinhaContaComponent` apresenta a conta real e a troca de senha. No estado obrigatório, o guard consulta `me` antes de abrir a rota e usa o layout sem menu. A tela foi verificada em desktop e com 390 px de largura.

As imagens usam dados demonstrativos de uma API fixture em loopback, com o bundle de desenvolvimento apontado temporariamente para essa API. A aplicação que já escutava na porta 8080 ficou fora do teste. A homologação visual e os testes de backend são evidências complementares. A captura da proteção do último administrador reproduz a apresentação da rejeição. A concorrência verdadeira foi validada em PostgreSQL isolado.

- [Login](evidencias/admin-identidade-0-2/01-login.png), [listagem](evidencias/admin-identidade-0-2/02-listagem.png) e [listagem mobile](evidencias/admin-identidade-0-2/11-listagem-mobile.png)
- [Cadastro](evidencias/admin-identidade-0-2/03-cadastro.png), [edição](evidencias/admin-identidade-0-2/04-edicao.png) e [redefinição](evidencias/admin-identidade-0-2/05-redefinicao.png)
- [Minha conta](evidencias/admin-identidade-0-2/06-minha-conta.png), [troca confirmada](evidencias/admin-identidade-0-2/07-alteracao-da-propria-senha.png) e [troca obrigatória](evidencias/admin-identidade-0-2/08-troca-obrigatoria.png)
- [Login com conta desativada](evidencias/admin-identidade-0-2/09-conta-desativada.png) e [proteção do último ativo](evidencias/admin-identidade-0-2/10-protecao-do-ultimo-ativo.png)

## Implantação e rollback

1. Preservar a migration 157 e os controles SMTP anteriores. Aplicar a 158 e coordenar o corte do Backend e do Admin, sem deixar versões antigas atendendo o backoffice após ativar a identidade individual.
2. Injetar um segredo forte e exclusivo do JWT administrativo. Provisionar temporariamente as quatro variáveis `CLICKMANAGER_ADMIN_BOOTSTRAP_*` do [módulo Administração](../../../clickmanager-backend/docs/platform/administracao.md#identidade-administrativa-individual), em uma instância controlada. O banco deve estar vazio de identidades. Validar criação, login restrito e troca da senha. Remover a senha inicial e desativar a flag.
3. Publicar o Admin compatível, atualizar os assets protegidos pelo service worker e verificar rejeição de JWTs antigos. Retirar as antigas variáveis de username e password dos ambientes. Criar um segundo administrador individual e confirmar o acesso do titular.
4. Validar o ingress HTTPS e as cotas de login na topologia de proxy. Monitorar 429, disponibilidade de banco e falhas de bootstrap. Se todas as identidades ficarem inacessíveis por incidente fora da operação normal, conter o acesso ao backoffice e usar recuperação controlada pelo DBA e equipe de segurança com o formato de hash suportado e nova versão de sessão. O bootstrap só cria em banco administrativo vazio.
5. O rollback seguro requer uma versão que reconheça a tabela, os hashes e a versão de sessão, mantendo as proteções SMTP instaladas. Se uma regressão exigir voltar a uma versão que ainda usa a conta fixa, suspender o backoffice administrativo e publicar uma correção compatível. Preservar tabela e sessões revogadas. Nenhuma reversão deve reativar a conta antiga ou descartar os administradores cadastrados.

## Validação

O baseline do Backend aprovou 58 testes focados. A primeira tentativa do baseline Angular encontrou uma desconexão local do Chrome. A reexecução dos arquivos do SHA inicial aprovou 41 testes. O App permaneceu na branch de origem, no mesmo SHA e com working tree limpa.

| Verificação final | Resultado |
|---|---|
| Backend com Maven `package` | 90 testes focados aprovados, incluindo 7 testes de integração com PostgreSQL e filtros reais. JAR gerado |
| Arquitetura e segurança | Administração, Identidade, Assinaturas, regras de segurança e roteamento aprovados. JWT empresarial, SMTP e logs externos cobertos pelas regressões focadas |
| Admin com Chrome Headless | 144 testes Angular aprovados. Os 5 testes de ícones do pré-teste também aprovaram |
| Build Admin | Build de produção concluído |
| Homologação visual local | 11 capturas sanitizadas com administradores fictícios |

A suíte integral do Backend e a aplicação da cadeia de migrations sobre uma cópia de produção ficaram fora desta execução. A migration 158 foi aplicada no banco PostgreSQL isolado. A navegação visual usou API simulada e os contratos sensíveis foram exercitados nos testes de integração do Backend.

## Decisão

**GO para homologação controlada.** Os testes demonstraram bootstrap único, revogação de sessões, bloqueio do token restrito fora das rotas de troca, proteção concorrente do último administrador e isolamento do principal empresarial. O corte depende da validação conjunta com o ingress e da retirada da configuração antiga. A publicação em produção exige validação própria.

Backend e Admin seguem em `feature/admin-identidade-individual-0-2`. O commit local do Backend é `e4a6a209ae0b78aa402e117d6f1a4fe3baee8af5`. O Admin registra este relatório no commit local do recorte. As alterações anteriores foram preservadas. Operações remotas e o Recorte 0.3 ficaram fora da execução.
