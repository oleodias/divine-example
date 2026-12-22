# Instruções para o Claude neste repositório

## Regras de ouro
- **Não quebrar nada que funciona.** Altere só o necessário para o pedido. Na dúvida, pergunte antes.
- **Fluxo obrigatório:** branch nova → commit → Pull Request → merge **só com aprovação do Leonardo**.
  Nunca faça push direto na `main`.
- **Merge:** antes de cada merge, peça a aprovação do Leonardo. Aprovado, faça o merge na hora, em qualquer
  horário (não há mais janela de horário). PRs que mexem nos mesmos trechos entram uma de cada vez: atualize a
  seguinte com a `main`, refaça o build e os testes antes do merge.
- Converse com o usuário **em português**.

## Boas práticas de Git

### Commits — [Conventional Commits](https://www.conventionalcommits.org/pt-br/)
Formato: `<tipo>(<escopo opcional>): <descrição>`

| Tipo | Quando usar |
|---|---|
| `feat` | nova funcionalidade |
| `fix` | correção de bug |
| `docs` | documentação (README, guias) |
| `style` | visual/formatação, sem mudar lógica |
| `refactor` | reorganização de código sem mudar comportamento |
| `perf` | desempenho |
| `chore` | manutenção (build, deploy, configuração) |

- Título em português, no **imperativo**, minúsculo, sem ponto final, até **72 caracteres**.
  Ex.: `feat(editor): adiciona campo de fornecedor`, `fix(pptx): corrige proporção das fotos`.
- Corpo (opcional) separado por linha em branco: explica **o quê e por quê**.
- Um commit = uma mudança lógica. Não misture assuntos diferentes.
- Use `git commit -F` quando a mensagem tiver caracteres especiais (ex.: `</script`).

### Branches
- Formato: `<tipo>/<descricao-curta-em-kebab-case>` — ex.: `feat/filtro-por-status`, `fix/datas-capa`, `docs/readme`.
- Sem acentos, espaços ou maiúsculas. Uma branch por assunto.
- O GitHub apaga a branch automaticamente após o merge (opção ativada).

### Sem atribuição (decisão do Leonardo)
- **Nunca** incluir assinatura de ferramenta: nada de "Generated with Claude Code", link de sessão
  (`claude.ai/code/session…`) ou `Co-Authored-By` em commits, PRs, releases ou qualquer texto do repositório.

### README sempre atualizado (decisão do Leonardo)
- **Toda** atualização do sistema atualiza também o `README.md` (funcionalidades, uso, estrutura,
  prints se o visual mudar) — na mesma branch/PR da mudança.

### Pull Requests
- Título no mesmo padrão dos commits.
- Descrição com: **O que muda**, **Por quê**, **Impacto/segurança** (o que NÃO foi alterado) e **Capacidade**
  (impacto no plano gratuito; ver "Capacidade e custos").
- Versões estáveis recebem tag/release (`vX.Y-estavel`, ex.: `v1.0-estavel`).

## Arquitetura (resumo)
- `index.html` = cópia do `editor/Editor_Divine.html` gerado. **Nunca edite o `index.html` à mão.**
- Build: `cd editor && npm ci && npm run build` (versões fixadas no `package.json`/`package-lock.json`;
  não use `npm install <pacote>`, que pode trocar a versão das bibliotecas).
- `build_editor.js` embute as bibliotecas e os módulos nos marcadores `<!--PPTXGEN-->`, `<!--EXPORT-->` e `<!--INTRO-->`.
  A função `tag()` escapa `</script` — não remova.
- Dados no `localStorage` + exportar/importar JSON. `migrate()` precisa continuar idempotente.

## Ponto de retorno (combinado com o Leonardo)
- A tag **`v2.3-estavel`** é a versão estável mais recente (mês da reunião no "Gerar PowerPoint" e slides que se
  ajustam ao texto). A **`v2.2-estavel`** é a anterior (nuvem em São Paulo e primeiro acesso). Nunca apague.
- A tag **`v2.1-estavel`** é a última versão com nuvem **funcionando** (antes da migração para São Paulo).
  Se algo der errado numa mudança da nuvem, é para ela que se volta. Nunca apague.
- A tag **`v1.2-estavel`** é a última versão SEM nuvem (GitHub Pages + localStorage + JSON). Nunca apague.
- Se a nuvem der problema: (1) **Exportar dados** no editor; (2) reverter a PR da nuvem
  (botão *Revert* no GitHub); (3) **Importar dados** — o JSON é o mesmo formato da v1.2.
- O formato do JSON de exportação **não pode mudar**: campos auxiliares da nuvem começam com `_`
  e são removidos na exportação, na duplicação e na importação.

## Nuvem (Supabase)
- Projeto `xqxqbndgulcnyxgknyqb` (**São Paulo**, desde 11/2026). URL e chave **publicável** ficam em
  `editor/divine_nuvem.js` e em `.github/workflows/supabase-ativo.yml` (e no cron-job.org).
- Projeto antigo `osqibajvwoxzdugdwygn` (EUA, `divine-pd`): só backup após a migração; não usar.
  A chave secreta/service_role **nunca** entra no código.
- Esquema e regras de segurança: `supabase/schema.sql` (idempotente; rodar no SQL Editor).
- Portfólio da **equipe**: um registro por projeto, `versao` evita sobrescrever edição alheia;
  conflito vira cópia "(sua versão)". Excluir = lixeira (`excluido_em`); só some ao esvaziar.
- Usuários: cadastro público desligado; o admin cria em Authentication → Users → Add user
  (Auto Confirm). Todo usuário criado vira membro (trigger `novo_membro`).
- **Primeiro acesso** (seção 8 do `schema.sql`): `membros.configurado_em` vazio → após o login aparece a tela de
  nome (obrigatório), setor e função (texto livre). `pedir_senha` mostra "Crie a sua senha" (opcional) só para quem
  ainda não tinha entrado quando o SQL rodou. Sem os campos novos no banco, o editor segue como antes (fallback).
  Sem internet ao salvar, aparece "Fazer depois" (a tela volta no próximo acesso). Testes: Supabase simulado.
- Modo "só neste computador" continua existindo (chave `divine_editor_v1` no localStorage).
- Login (`divine_auth_<ref>`) e cópia local (`copia_<ref>`) são guardados **por projeto** Supabase (`<ref>` =
  subdomínio da URL): trocar de projeto pede novo login e nunca mistura dados. Sessão recusada pelo servidor
  (expirada/removida) → tela de login, preservando a cópia com o que não foi enviado.
- Modo nuvem: a cópia offline fica no **IndexedDB** (banco `divine_nuvem`, registro `copia_<ref>`), com o
  portfólio (`state`) e a lista do que já foi enviado (`meta`) **gravados juntos, no mesmo registro**.
  Nunca separe os dois: em 11/2026 o localStorage lotou (~5 MB com fotos), a cópia ficou velha enquanto
  a lista avançava e, ao reabrir, o editor mandou 34 projetos para a lixeira (2 vezes).
- A cópia antiga do localStorage (`divine_editor_nuvem_v1`/`divine_nuvem_meta`) é descartada ao abrir.
- Projeto novo recebe o id no navegador (`_novo`) e é gravado na cópia ANTES do envio (evita duplicar).
- Nunca testar contra o banco real com dados da equipe: use o Supabase simulado dos testes.
- O build ajusta o `publicPath` do pacote UMD do supabase-js (ver `build_editor.js`).
- `.github/workflows/supabase-ativo.yml` roda **a cada 4 horas** e faz 5 **escritas reais** (`public.manter_ativo()`)
  para o plano gratuito não pausar. Em 11/2026 pausou com um ping 2x/semana que só lia a hora.
  Em 12/2026 veio aviso de pausa com 1 escrita por dia: o Supabase pede "algumas requisições por dia".
  O GitHub desliga agendamentos após 60 dias sem commits no repositório: um ping externo
  (ex.: cron-job.org chamando a mesma função) é a garantia extra.

## Auditoria (histórico)
- Tabela `auditoria`, gravada **só pelo banco** (gatilhos `audita_projeto`/`audita_config` e a função
  `registrar_evento`). A equipe só lê; ninguém edita/apaga pelo editor. Guardada para sempre.
- Registra: criou, editou (com "de → para" por campo e por etapa), excluiu, restaurou, apagou de vez,
  ciclo da capa, PowerPoint gerado, importação e motivo.
- **Motivo obrigatório** ao pausar/cancelar no modo nuvem (sem motivo, o status volta ao anterior).
- Eventos do editor ficam numa fila no `divine_nuvem_meta` (funciona offline) e são descartados ao
  sair da conta, para nunca serem enviados no nome de outra pessoa.
- Para valer, cada pessoa precisa usar o **próprio login**.

## Capacidade e custos (decisão do Leonardo)
O sistema vai escalar para mais pessoas da Divine. **Toda mudança** (código, dados, fotos, usuários) vem com uma
análise: o plano gratuito ainda comporta? O objetivo é avisar com antecedência quando for preciso levar os custos
à gerente da Divine.
- Limites gratuitos de referência (**conferir em supabase.com/pricing e na documentação do GitHub Pages**, mudam):
  - Supabase (cotas valem para a organização inteira, exceto o banco): banco **500 MB por projeto**, tráfego de
    saída (egress) **5 GB/mês**, 50.000 usuários ativos/mês, Storage 1 GB, Log Ingest 5 GB, Log Query 1.000 GB;
    2 projetos ativos (projeto **pausado não conta**). Pausa após 7 dias sem uso e não tem backup.
  - GitHub Pages (repositório público): site até 1 GB, ~100 GB/mês de tráfego.
- Medir: `supabase/uso.sql` (só leitura; espaço, usuários, fotos). O **egress não aparece via SQL**:
  ver no painel do Supabase, em Organization → Usage (o "Database Size" de lá soma todos os projetos).
- Toda PR traz a linha **Capacidade**: impacto em banco, egress, usuários e site ("sem impacto" vale) e,
  quando a mudança envolver dados, fotos ou usuários, a % de uso atual.
- Níveis de alerta em qualquer limite: **50%** → avisar o Leonardo e propor otimização; **70%** → preparar o
  material de custos para a gerente; **80%** → decidir entre otimizar e migrar para o plano pago.
- Ponto de atenção principal: **egress**. As fotos ficam dentro do registro do projeto (base64). Cada salvamento
  envia o projeto inteiro, e cada editor aberto (inclusive o de quem editou) baixa o projeto inteiro de novo na
  verificação seguinte (a cada 30 s). Solução técnica antes de pagar: fotos no Storage ("Fase 2").
- Custo de referência: Supabase Pro ~US$ 25/mês por organização, com backup diário e sem pausa. O GitHub Pages
  continua grátis com o repositório público. Domínio próprio é opcional.
- Ponto de partida (01/12/2026): banco 19 MB (3,8%), 4 usuários, 35 projetos ativos, 37 fotos (5,5 MB),
  site 1,8 MB. O projeto antigo dos EUA ocupa 1 das 2 vagas de projeto gratuito.
  Egress (25/11 a 01/12, 2 pessoas usando): ~146 MB na semana. 84 MB vieram da migração em 25/11; dia
  típico ~19 MB; dia de muita edição ~46 MB. Projeção: ~0,4 a 1 GB/mês (8 a 20% de 5 GB). Com mais
  usuários ativos, o egress cresce junto (estimativa de 0,8 a 2 GB/mês com 4 a 5 pessoas).
  Painel em 01/12: egress 0,155 GB (3%), 3 usuários ativos, Log Query 45,7 GB (4,6%), Log Ingest 0,004 GB,
  Storage 0 GB.

## Cuidados conhecidos
- `#logoFallback` e `#wmFallback` precisam existir no HTML (usados por `aplicaLogo()`).
- A caligrafia da animação usa proporção **3.1761** (WORD_AR) para pousar no pixel exato do `#logoTop`.
- Animação de entrada: `oncePerSession:false`, `tagTop:0.905`.
- Responsáveis (`RESP_OPCOES`) incluem Trade; valores antigos fora da lista devem ser preservados.
- Antes de abrir PR, gere o build e teste no navegador (abrir a página e gerar o PowerPoint).
