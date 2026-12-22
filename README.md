<div align="center">

<img src="docs/img/animacao-entrada.jpg" alt="Divine — Chocolate de Verdade" width="100%">

# 🍫 Divine P&D · Acompanhamento de Projetos

**Editor web que organiza o portfólio de novos produtos da Divine Chocolates
e gera, com um clique, a apresentação em PowerPoint da reunião de P&D.**

[![Abrir o editor](https://img.shields.io/badge/▶_Abrir_o_editor-online-E0A33A?style=for-the-badge)](https://oleodias.github.io/divine-example/)
[![Versão](https://img.shields.io/github/v/release/oleodias/divine-example?label=vers%C3%A3o&style=for-the-badge&color=4A2A1A)](../../releases/latest)
![Status: beta](https://img.shields.io/badge/status-beta-E0A33A?style=for-the-badge)

🧪 **Versão beta:** sistema em fase de testes com a equipe de P&D. Sugestões e ajustes: falar com a Isabele.

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![PptxGenJS](https://img.shields.io/badge/PptxGenJS-D24726?logo=microsoftpowerpoint&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222?logo=githubpages&logoColor=white)

</div>

---

## ✨ Sobre o projeto

Antes, cada reunião de acompanhamento exigia montar slides à mão, projeto por projeto.
Agora a equipe de **Pesquisa & Desenvolvimento** preenche um formulário simples no
navegador, e o editor gera uma **apresentação com a identidade visual da Divine**,
com capa, slides por projeto, galeria de fotos, orçamento e animações.

Tudo fica em **um único arquivo HTML**. Não precisa de instalação, servidor nem login,
e funciona até offline.

<div align="center">
<img src="docs/img/editor.jpg" alt="Tela do editor" width="90%">
<br><sub><i>Editor: portfólio à esquerda e formulário do projeto à direita</i></sub>
</div>

---

## 🚀 Funcionalidades

| | Recurso | Detalhes |
|---|---|---|
| 📋 | **Portfólio de projetos** | Crie, duplique, exclua e **reordene arrastando**. A numeração é automática. A lista ocupa **toda a altura da lateral** e tem **rolagem própria**: desce sem mover o projeto aberto, com os botões sempre à vista. |
| 🗂️ | **Portfólio por status** | Projetos separados em **Em andamento** (ordenados por prioridade), **Pausados**, **Finalizados** e **Cancelados**, em grupos recolhíveis. Nada é apagado: basta mudar o *Status geral*. |
| 🗓️ | **Cronograma de etapas** | Etapas com responsável e prazo. Clique na bolinha para alternar o status. |
| 🚦 | **Status visual** | ✓ Concluído · ◐ Em andamento · ! Bloqueado · ○ Não iniciado |
| 👥 | **Responsáveis** | Lista com as áreas (P&D, Compras, Marketing, Trade, Produção…) e os nomes já usados. |
| 📅 | **Datas automáticas** | Máscara `dd/mm/aaaa` na abertura e "Atualizado em" preenchido sozinho. |
| 📝 | **Pendências e próximas ações** | Uma por linha, já formatadas em tópicos no slide. |
| 💰 | **Orçamento** | Custo estimado × real, fornecedores, aprovação e observações. |
| 🖼️ | **Galeria de fotos** | Layout justificado que **respeita a proporção** de cada imagem, sem distorcer. |
| 🔎 | **Pesquisa de mercado** | Link clicável direto no slide do projeto. |
| ⬇️ | **Gerar PowerPoint** | `.pptx` nativo, editável, com transições *fade* e entradas em cascata. Slides completos só dos projetos em andamento, mais um **resumo** dos pausados, finalizados e cancelados. |
| 📆 | **Mês da reunião** | Ao gerar, um pop-up pede o **mês e o ano da capa**, já com o mês atual marcado: é só clicar (setas para o ano, grade com os meses), sem digitar. A escolha vira o ciclo da equipe. |
| 📐 | **Slides que se ajustam ao texto** | Cada texto é medido antes de montar o slide. Caixa vazia fica compacta e cede o espaço; o que não couber segue num slide de **continuação**, sem cortar nada e sem fonte ilegível. |
| ☁️ | **Nuvem da equipe** | Login com e-mail e senha; o portfólio é compartilhado e salvo automaticamente no Supabase, com aviso de edição simultânea e lixeira. |
| 🙋 | **Primeiro acesso** | Na primeira entrada, a pessoa informa **nome**, **setor** e **função** e pode trocar a senha provisória por uma só dela. Tudo editável depois em *Minha conta*. |
| 🧾 | **Histórico auditável** | Quem fez o quê e quando, com o "de → para" de cada campo, gravado pelo servidor e imutável. Motivo obrigatório ao pausar ou cancelar. |
| 💾 | **Funciona offline** | Cópia local no próprio navegador (IndexedDB, comporta centenas de MB com fotos); sincroniza ao reconectar. Modo "só neste computador" e **Exportar/Importar dados** (JSON) como backup. |
| ✨ | **Animação de entrada** | A caligrafia "Divine" desenhada em dourado a cada acesso, com botão **Pular**. |
| 📈 | **Progresso das etapas** | Barra em cada projeto da lista e selo **"X de Y concluídas"** no editor e no slide. |
| ↩️ | **Desfazer** | Removeu uma etapa, foto ou projeto sem querer? O aviso traz o botão **Desfazer**. |
| ✅ | **Validação de datas** | Datas impossíveis (ex.: 31/02) são sinalizadas logo abaixo do campo. |
| ♿ | **Acessível** | Contraste adequado, navegação por teclado (Tab, Enter, Alt+↑/↓ nas etapas) e foco visível. |
| 🎨 | **Visual Divine** | Títulos em Fraunces, textos em Inter (embutidas, funcionam offline) e selects no estilo da marca. |

---

## 🎞️ A apresentação gerada

<table>
<tr>
<td width="50%"><img src="docs/img/slide-1.jpg" alt="Capa"><br><sub><b>Capa:</b> ciclo da reunião e foto da marca</sub></td>
<td width="50%"><img src="docs/img/slide-2.jpg" alt="Status do projeto"><br><sub><b>Projeto:</b> cronograma, pendências e próximas ações</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/slide-3.jpg" alt="Imagens e orçamento"><br><sub><b>Imagens e orçamento</b> do produto</sub></td>
<td width="50%"><img src="docs/img/slide-4.jpg" alt="Resumo do portfólio"><br><sub><b>Resumo:</b> pausados, finalizados e cancelados</sub></td>
</tr>
</table>

**Textos longos não saem do slide.** O gerador mede cada texto e ajusta o layout:

- **Pendências, próximas ações e observações:** a caixa vazia vira uma linha compacta ("Nenhuma pendência") e o
  espaço vai para quem tem conteúdo.
- **Nome do projeto, responsável, etapas e orçamento** diminuem um pouco a fonte ou quebram em duas linhas quando
  precisam.
- **Limite de leitura:** a fonte nunca fica abaixo de 9,5 pt no texto e 8,5 pt na tabela de etapas.
- **Continuação:** o que não couber vai para um slide marcado **"CONTINUAÇÃO"**, logo depois do original, com o
  mesmo visual e as mesmas animações. O resumo também continua em outro slide, em vez de esconder nomes.

---

## 🧭 Como usar

1. Acesse **[oleodias.github.io/divine-example](https://oleodias.github.io/divine-example/)** e entre com o seu
   e-mail e senha (o administrador cria os acessos). No **primeiro acesso**, informe seu nome, setor e função
   e, se quiser, crie a sua própria senha.
2. Escolha um projeto no **Portfólio** (ou clique em **+ Novo projeto**).
3. Preencha identificação, etapas, pendências, fotos e orçamento.
4. Clique em **⬇ Gerar PowerPoint**, confira o **mês da reunião** (já vem o mês atual; clique em outro se
   precisar) e confirme. Pronto!

<table>
<tr>
<td width="50%" align="center"><img src="docs/img/primeiro-acesso.jpg" alt="Tela de primeiro acesso" width="320"><br><sub><i>Primeiro acesso: nome, setor, função e senha própria</i></sub></td>
<td width="50%" align="center"><img src="docs/img/gerar-powerpoint.jpg" alt="Escolha do mês ao gerar o PowerPoint" width="340"><br><sub><i>Gerar PowerPoint: mês e ano da capa por clique</i></sub></td>
</tr>
</table>

> 💡 **Dica:** tudo é salvo sozinho na nuvem — o topo mostra **"Salvo na nuvem"**. Sem internet, o editor
> continua funcionando e envia as alterações quando a conexão voltar. **Exportar dados** segue disponível como backup.

---

## 🗂️ Estrutura do repositório

```
├── index.html                  ← o editor publicado (GitHub Pages)
├── editor/
│   ├── editor_src.html         ← código-fonte da interface
│   ├── build_editor.js         ← monta o arquivo único Editor_Divine.html
│   ├── divine_export.js        ← gera os slides (layout, ajuste ao texto, continuação, galeria, orçamento)
│   ├── divine_anim.js          ← transições e animações do PowerPoint
│   ├── divine-intro.js         ← animação de entrada da página
│   ├── divine_logo.js / divine_capa.js / divine_intro_assets.js  ← imagens embutidas
│   ├── processa_logo.py / processa_capa.py / processa_intro.py   ← preparam as imagens
│   ├── divine_nuvem.js         ← login, sincronização com o Supabase, lixeira e histórico
│   └── migra_dados.py          ← converte backups antigos para o formato atual
├── supabase/schema.sql         ← banco: tabelas, regras de segurança e auditoria (rodar no SQL Editor)
├── supabase/uso.sql            ← consulta só de leitura: quanto do plano gratuito está em uso
├── apresentacao/               ← modelo estático em Python (python-pptx)
├── assets/                     ← arquivos originais da marca (logo, capa, caligrafia)
└── docs/img/                   ← imagens deste README
```

---

## 🛠️ Para desenvolvedores

O editor é escrito em `editor/editor_src.html` e "empacotado" num único HTML,
com bibliotecas, logo e animações embutidas:

```bash
cd editor
npm ci          # instala as versões fixadas no package-lock.json
npm run build   # gera Editor_Divine.html e atualiza o ../index.html
```

Ao publicar na `main`, o **GitHub Pages** atualiza o site automaticamente.
As mudanças entram por *Pull Request* e cada versão estável recebe uma *tag*
(ex.: [`v1.0-estavel`](../../releases)).

### ☁️ Nuvem (Supabase)
- Projeto Supabase na região **South America (São Paulo)**; endereço e chave **pública** em `editor/divine_nuvem.js`.
- Banco, regras de segurança e auditoria: `supabase/schema.sql` (rodar no SQL Editor; pode rodar de novo).
- Usuários: cadastro público desligado — o administrador cria em *Authentication → Users*. No primeiro login,
  a pessoa preenche nome, setor e função (seção 8 do `schema.sql`) e, se for usuário novo, pode trocar a senha.
- Plano gratuito pausa após 7 dias sem uso: `.github/workflows/supabase-ativo.yml` (a cada 4 horas, 5 chamadas) e um
  agendamento externo (cron-job.org) chamam `manter_ativo()`.
- Login e cópia local são guardados **por projeto**: trocar de projeto Supabase pede um novo login, sem
  misturar dados.
- Capacidade do plano gratuito: `supabase/uso.sql` (só leitura) mostra o espaço usado; limites, níveis de
  alerta e custos de referência estão em "Capacidade e custos" no `CLAUDE.md`.

---

## 👨‍💻 Desenvolvedor

<div align="center">

<table>
<tr>
<td align="center" width="420">
<br>
<h3>Leonardo Dias</h3>
<sub>IDEALIZAÇÃO E DESENVOLVIMENTO</sub>
<br><br>
<a href="https://github.com/oleodias"><img src="https://img.shields.io/badge/GitHub-@oleodias-E0A33A?style=for-the-badge&logo=github&logoColor=white&labelColor=181717" alt="GitHub @oleodias"></a>
<br><br>
</td>
</tr>
</table>

Projeto desenvolvido para a área de **Pesquisa & Desenvolvimento** da **Divine Chocolates**.

<br>
<sub>© 2026 Leonardo Dias</sub>

</div>
