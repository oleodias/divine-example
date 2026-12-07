/* Divine Chocolates — exportação do PPTX de acompanhamento de projetos.
   Funciona no navegador (PptxGenJS global) e no Node (require). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    let logo = null, capa = null;
    try { logo = require("./divine_logo.js"); } catch (e) {}
    try { capa = require("./divine_capa.js"); } catch (e) {}
    module.exports = factory(logo, capa);
  } else root.DivineExport = factory(root.DivineLogo || null, root.DivineCapa || null);
})(typeof self !== "undefined" ? self : this, function (LOGO, CAPA) {

  const C = {
    CHOC: "3E2419", CHOC2: "5A3A2A", CHOC3: "7A5238", RED: "A83224",
    GOLD: "C9932E", GOLDLT: "E0A53A", CREAM: "FBF6EA", CREAM2: "F4EAD7",
    CREAM3: "F9F3E4", LINE: "E3D6BF", INK: "2A1B12", MUTE: "776650",
    WHITE: "FFFFFF", CREAMTXT: "E7D8C2",
    G: "43A047", GD: "2E7D32", GB: "E6F1E3",
    A: "E0A53A", AD: "9A6A12", AB: "FBEFD3",
    R: "C0392F", RD: "B23A2A",
    N: "CDBDA4", ND: "8A7A66",
    OBS_BG: "FDF3DC", OBS_LN: "E8CF93",
  };
  const FONT = "Segoe UI", SCRIPT = "Segoe Script", SERIF = "Georgia";
  const NOLINE = { color: C.WHITE, width: 0, transparency: 100 };

  const STATUS_GERAL = {
    "EM ANDAMENTO":  { fill: "F4BE52", tc: "3A2306" },
    "CONCLUÍDO":     { fill: "52B356", tc: C.WHITE },
    "PAUSADO":       { fill: "E4D8C2", tc: "4E3F2C" },
    "EM TESTE":      { fill: "FFF0CC", tc: "7A520A" },
    "PLANEJAMENTO":  { fill: "F3E7D2", tc: "4E3122" },
    "CANCELADO":     { fill: "D9483B", tc: C.WHITE },
  };

  // grupos do portfólio pelo "Status geral" — mesma regra no editor e na apresentação
  const GRUPOS = [
    { id: "ativos",      nome: "Em andamento", status: ["EM ANDAMENTO", "EM TESTE", "PLANEJAMENTO"] },
    { id: "pausados",    nome: "Pausados",     status: ["PAUSADO"] },
    { id: "finalizados", nome: "Finalizados",  status: ["CONCLUÍDO"] },
    { id: "cancelados",  nome: "Cancelados",   status: ["CANCELADO"] },
  ];
  const PRI_ORDEM = { "ALTA": 0, "MÉDIA": 1, "BAIXA": 2 };
  // status desconhecido cai em "ativos": nenhum projeto some da pauta por engano
  function grupoDe(p) {
    const sg = (p && p.statusGeral) || "PLANEJAMENTO";
    const g = GRUPOS.find(g => g.status.indexOf(sg) >= 0);
    return g ? g.id : "ativos";
  }
  function ordemPri(p) { const v = PRI_ORDEM[p && p.prioridade]; return v == null ? 3 : v; }
  // { ativos: [{p, i}], pausados: [...], ... } — i = índice real em projects.
  // "Em andamento" é ordenado por prioridade; empate mantém a ordem manual.
  function agrupa(projects) {
    const out = {};
    GRUPOS.forEach(g => { out[g.id] = []; });
    (projects || []).forEach((p, i) => out[grupoDe(p)].push({ p, i }));
    out.ativos.sort((a, b) => ordemPri(a.p) - ordemPri(b.p) || a.i - b.i);
    return out;
  }

  /* ---------------- medição de texto ----------------
     O PowerPoint não diminui o texto sozinho: o que não cabe vaza da caixa. Por isso o gerador mede
     cada texto antes de montar o slide e escolhe tamanho de card, fonte e quebra.
     Larguras em milésimos de em (caracteres 32 a 126) da Inter e da DejaVu Serif Bold, medidas no
     navegador. Comparadas com um slide real do PowerPoint, são de 2% a 13% MAIS largas que a Segoe UI
     e a Georgia da apresentação: essa diferença é a folga (se cabe na medida, cabe no PowerPoint).
     São também as fontes que o LibreOffice usa nos testes, então o teste confere a mesma conta. */
  const LARG = {
    r: [281,288,466,633,642,982,644,300,365,365,501,662,288,460,288,360,631,407,610,618,646,608,620,566,619,620,288,302,662,662,662,511,966,690,654,730,722,601,590,746,743,269,571,672,565,903,753,765,639,765,644,642,646,744,690,985,682,679,629,365,360,365,471,456,323,562,612,571,612,583,370,613,591,242,242,549,242,876,591,600,612,612,376,528,327,591,562,818,546,562,552,426,333,426,662],
    b: [237,338,552,649,655,1016,672,339,377,377,559,679,334,468,334,388,674,431,630,646,676,639,649,582,651,649,334,343,679,679,679,560,1016,747,662,740,722,607,587,750,747,281,584,719,565,932,762,771,648,777,657,655,667,732,747,1038,738,731,664,377,388,377,487,476,365,581,630,588,630,596,398,632,623,271,271,580,271,913,623,613,630,630,407,560,366,623,600,850,580,602,573,469,372,469,679],
    s: [348,439,521,838,696,950,903,306,473,473,523,838,348,415,348,365,696,696,696,696,696,696,696,696,696,696,369,369,838,838,838,586,1000,776,845,796,867,762,710,854,945,468,473,869,703,1107,914,871,752,871,831,722,744,872,776,1123,776,714,730,473,365,473,838,500,500,648,699,609,699,636,430,699,727,380,362,693,380,1058,727,667,699,699,527,563,462,727,581,861,596,581,568,643,364,643,838],
  };
  // fora da tabela: [regular, negrito, serifa]
  const LARG_ESP = {
    "•": [563, 474, 639], "—": [1000, 1000, 1000], "–": [500, 500, 500], "…": [864, 1002, 1000],
    "“": [440, 540, 575], "”": [440, 532, 575], "‘": [261, 311, 348], "’": [261, 311, 348],
    "→": [954, 954, 838], "✓": [884, 882, 884], "×": [662, 679, 838], "‖": [479, 565, 500],
    "°": [456, 459, 500], "ª": [450, 484, 487], "º": [450, 482, 500], "€": [667, 685, 696],
    "²": [442, 460, 438], "³": [446, 472, 438], "½": [847, 881, 1043], "·": [288, 334, 348],
  };
  const FOLGA = 1.03;
  function largCh(ch, est) {
    let c = ch.charCodeAt(0);
    if (c >= 32 && c <= 126) return LARG[est][c - 32];
    if (LARG_ESP[ch]) return LARG_ESP[ch][est === "r" ? 0 : est === "b" ? 1 : 2];
    const base = ch.normalize ? ch.normalize("NFD")[0] : ch;   // á → a, Ç → C
    c = base.charCodeAt(0);
    if (base !== ch && c >= 32 && c <= 126) return LARG[est][c - 32];
    if (ch.codePointAt(0) > 0x2500) return 1150;               // emoji e símbolos
    return est === "s" ? 760 : 680;                            // desconhecido: largo, por segurança
  }
  // largura em polegadas; est: "r" regular (e itálico), "b" negrito, "s" títulos em serifa
  function largura(t, est, fs) {
    let m = 0;
    for (const ch of String(t)) m += largCh(ch, est);
    return m / 1000 * fs / 72 * FOLGA;
  }
  // quebra um parágrafo em linhas como o PowerPoint: por palavra; palavra maior que a linha é partida
  function quebra(t, w, est, fs) {
    const palavras = String(t).split(/\s+/).filter(Boolean), linhas = [];
    let atual = "";
    for (let p of palavras) {
      while (largura(p, est, fs) > w && p.length > 1) {      // palavra que não cabe nem sozinha
        if (atual) { linhas.push(atual); atual = ""; }
        let k = p.length - 1;
        while (k > 1 && largura(p.slice(0, k), est, fs) > w) k--;
        linhas.push(p.slice(0, k)); p = p.slice(k);
      }
      const tenta = atual ? atual + " " + p : p;
      if (atual && largura(tenta, est, fs) > w) { linhas.push(atual); atual = p; }
      else atual = tenta;
    }
    linhas.push(atual);
    return linhas;
  }
  const pt = v => v / 72;   // pontos → polegadas

  /* Parágrafos: [{ t, bullet }]. Itens de lista têm "•  " na frente; a linha quebrada volta à margem,
     como sempre foi. `cont` = continuação de um item do slide anterior (sem marcador). */
  const PREFIXO = "•  ";
  function linhasPar(p, w, est, fs) { return quebra((p.bullet ? PREFIXO : "") + p.t, w, est, fs); }
  // altura (pol.) de um bloco de parágrafos com entrelinha exata `lsp` e espaço após cada parágrafo `psa`
  function alturaParas(paras, w, est, fs, lsp, psa) {
    let h = 0;
    paras.forEach(p => { h += linhasPar(p, w, est, fs).length * lsp + psa; });
    return pt(h);
  }
  // separa o que cabe em `hMax` (sempre em fim de linha) do que vai para o próximo slide
  function divide(paras, w, est, fs, lsp, psa, hMax) {
    const cabe = [], resto = [];
    let h = 0, i = 0;
    for (; i < paras.length; i++) {
      const p = paras[i], ls = linhasPar(p, w, est, fs), hp = ls.length * lsp + psa;
      if (pt(h + hp) <= hMax) { cabe.push(p); h += hp; continue; }
      const k = Math.floor((hMax * 72 - h - psa) / lsp + 1e-6);   // linhas deste parágrafo que ainda cabem
      // texto corrido parte em qualquer fim de linha; um tópico só parte se for longo (2+ linhas de cada lado)
      const parte = p.bullet ? (k >= 2 && ls.length - k >= 2) : k >= 1;
      if (parte) {
        const sem = ls.slice();
        if (p.bullet) sem[0] = sem[0].replace(/^•\s*/, "");
        cabe.push(Object.assign({}, p, { t: sem.slice(0, k).join(" ") }));
        resto.push({ t: sem.slice(k).join(" "), bullet: false, cont: true });
      } else resto.push(p);
      i++;
      break;
    }
    for (; i < paras.length; i++) resto.push(paras[i]);
    return [cabe, resto];
  }
  // parágrafos → trechos do pptxgenjs (marcador dourado em negrito, texto na cor do card)
  function trechos(paras, cor, italic) {
    const out = [];
    paras.forEach(p => {
      if (p.bullet) out.push({ text: PREFIXO, options: { bold: true, italic: false, color: C.GOLD, breakLine: false } });
      out.push({ text: p.t, options: { color: cor, italic: !!italic, breakLine: true } });
    });
    return out;
  }
  // lista (Pendências/Próximas ações/nomes) e texto livre (Observações) no formato de parágrafos
  const paraLista = itens => (itens || []).map(t => String(t == null ? "" : t).trim()).filter(Boolean).map(t => ({ t, bullet: true }));
  const paraTexto = txt => String(txt == null ? "" : txt).replace(/\r/g, "").trim() ? String(txt).replace(/\r/g, "").replace(/\s+$/, "").split("\n").map(t => ({ t, bullet: false })) : [];

  function pillOpts(x, y, w, h, fill, tc, size, extra) {
    return Object.assign({
      shape: "roundRect", rectRadius: h / 2.6, x, y, w, h,
      fill: fill ? { color: fill } : { color: C.WHITE, transparency: 100 },
      line: NOLINE, align: "center", valign: "middle",
      fontSize: size, bold: true, color: tc, fontFace: FONT, margin: 0,
    }, extra || {});
  }

  function dot(slide, cx, cy, st, d) {
    d = d || 0.235;
    const base = { shape: "ellipse", x: cx - d / 2, y: cy - d / 2, w: d, h: d, margin: 0, align: "center", valign: "middle", fontFace: FONT, fontSize: 11, bold: true };
    if (st === "g") slide.addText("✓", Object.assign(base, { fill: { color: C.G }, line: NOLINE, color: C.WHITE }));
    else if (st === "a") slide.addText("", Object.assign(base, { fill: { color: C.A }, line: NOLINE }));
    else if (st === "r") slide.addText("!", Object.assign(base, { fill: { color: C.R }, line: NOLINE, color: C.WHITE }));
    else slide.addText("", Object.assign(base, { fill: { color: C.WHITE }, line: { color: C.N, width: 1.5 } }));
  }

  function iconCircle(slide, x, y, fill, sym, name) {
    slide.addText(sym, { shape: "ellipse", x, y, w: 0.26, h: 0.26, fill: { color: fill }, line: NOLINE, color: C.WHITE, fontSize: 12, bold: true, align: "center", valign: "middle", margin: 0, fontFace: FONT, ...(name ? { objectName: name } : {}) });
  }

  function logo(slide) {
    // logo oficial embutida quando disponível; senão, marcador provisório
    if (LOGO && LOGO.WORDMARK) {
      const lh = 0.54, lw = lh * LOGO.WM_AR;
      slide.addImage({ data: LOGO.WORDMARK, x: 0.32, y: (0.98 - lh) / 2, w: lw, h: lh });
      return 0.32 + lw + 0.18;
    }
    slide.addText("Divine", { shape: "roundRect", rectRadius: 0.13, x: 0.30, y: 0.17, w: 0.62, h: 0.62, fill: { color: C.RED }, line: NOLINE, color: C.GOLDLT, fontSize: 10, bold: true, italic: true, fontFace: SCRIPT, align: "center", valign: "middle", margin: 0 });
    return 1.08;
  }

  function header(slide, eyebrow, title, prioridade, statusGeral) {
    if (CAPA && CAPA.HEADER) {
      slide.addImage({ data: CAPA.HEADER, x: 0, y: 0, w: 13.333, h: 0.98 });
    } else {
      slide.addShape("rect", { x: 0, y: 0, w: 13.333, h: 0.98, fill: { color: C.CHOC }, line: NOLINE });
    }
    slide.addShape("rect", { x: 0, y: 0.98, w: 13.333, h: 0.028, fill: { color: C.GOLD }, line: NOLINE });
    const txX = logo(slide);
    slide.addText(eyebrow, { x: txX + 0.02, y: 0.155, w: 8.0, h: 0.25, fontSize: 10, bold: true, color: C.GOLDLT, fontFace: FONT, margin: 0 });
    // nome do projeto: 26 pt; longo → diminui até 20 pt; ainda longo → 2 linhas (18 a 11 pt).
    // Nunca passa por cima dos selos de prioridade/status.
    const tw = (prioridade || statusGeral ? 9.2 : 13.0) - txX;
    let fs = 26;
    while (fs > 20 && largura(title, "s", fs) > tw) fs--;
    if (largura(title, "s", fs) <= tw) {
      slide.addText(title, { x: txX, y: 0.36, w: tw, h: 0.58, fontSize: fs, bold: true, color: C.WHITE, fontFace: SERIF, margin: 0 });
    } else {
      fs = 18;
      while (fs > 11 && quebra(title, tw, "s", fs).length > 2) fs--;
      slide.addText(title, { x: txX, y: 0.36, w: tw, h: 0.60, fontSize: fs, bold: true, color: C.WHITE, fontFace: SERIF, margin: 0,
        valign: "middle", lineSpacing: Math.round(fs * 1.12) });
    }
    if (prioridade) {
      slide.addText("PRIORIDADE", { x: 9.35, y: 0.14, w: 1.55, h: 0.2, fontSize: 8, bold: true, color: C.CREAMTXT, align: "center", fontFace: FONT, margin: 0 });
      slide.addText(prioridade, pillOpts(9.35, 0.40, 1.55, 0.40, C.WHITE, C.CHOC, 11.5));
    }
    if (statusGeral) {
      const sg = STATUS_GERAL[statusGeral] || { fill: C.CREAM2, tc: C.CHOC };
      slide.addText("STATUS GERAL", { x: 11.10, y: 0.14, w: 1.90, h: 0.2, fontSize: 8, bold: true, color: C.CREAMTXT, align: "center", fontFace: FONT, margin: 0 });
      slide.addText(statusGeral, pillOpts(11.10, 0.40, 1.90, 0.40, sg.fill, sg.tc, 11.5));
    }
  }

  function subband(slide, resp, abertura, atualizado, link) {
    slide.addShape("rect", { x: 0, y: 1.008, w: 13.333, h: 0.40, fill: { color: C.CREAM2 }, line: NOLINE });
    const temLink = link && String(link).trim();
    const lw = temLink ? 5.8 : 8.4, r = resp || "—", ab = abertura || "—";
    const larg1 = fs => largura("Responsável: ", "b", fs) + largura(r + "      ", "r", fs) + largura("Data de abertura: ", "b", fs) + largura(ab, "r", fs);
    if (larg1(10) <= lw || larg1(9) <= lw) {   // cabe numa linha (como sempre foi; 9 pt se precisar)
      slide.addText([
        { text: "Responsável: ", options: { bold: true, color: C.CHOC } },
        { text: r + "      ", options: { color: C.CHOC2 } },
        { text: "Data de abertura: ", options: { bold: true, color: C.CHOC } },
        { text: ab, options: { color: C.CHOC2 } },
      ], { x: 0.38, y: 1.075, w: lw, h: 0.28, fontSize: larg1(10) <= lw ? 10 : 9, fontFace: FONT, margin: 0 });
    } else {                                   // responsável longo: duas linhas, sem invadir o botão da pesquisa
      let fs = 9;
      while (fs > 7 && largura("Responsável: ", "b", fs) + largura(r, "r", fs) > lw) fs -= 0.5;
      slide.addText([
        { text: "Responsável: ", options: { bold: true, color: C.CHOC } },
        { text: r, options: { color: C.CHOC2, breakLine: true } },
        { text: "Data de abertura: ", options: { bold: true, color: C.CHOC } },
        { text: ab, options: { color: C.CHOC2 } },
      ], { x: 0.38, y: 1.022, w: lw, h: 0.37, fontSize: fs, fontFace: FONT, margin: 0, valign: "middle", lineSpacing: Math.round(fs * 1.2 * 2) / 2 });
    }
    if (temLink) {   // chip clicável da pesquisa de mercado
      const url = /^https?:\/\//i.test(link) ? link : "https://" + link;
      slide.addText([{ text: "🔎  Pesquisa de mercado  ↗", options: { hyperlink: { url } } }],
        { shape: "roundRect", rectRadius: 0.13, x: 6.35, y: 1.045, w: 3.35, h: 0.32,
          fill: { color: C.WHITE }, line: { color: C.GOLD, width: 1 },
          fontSize: 9.5, bold: true, color: C.CHOC, align: "center", valign: "middle", margin: 0, fontFace: FONT });
    }
    slide.addText("Atualizado: " + (atualizado || "—"), { x: 9.9, y: 1.075, w: 3.05, h: 0.28, fontSize: 9.5, italic: true, color: C.MUTE, align: "right", fontFace: FONT, margin: 0 });
  }

  function footer(slide, legend) {
    slide.addShape("rect", { x: 0, y: 7.18, w: 13.333, h: 0.32, fill: { color: C.CHOC }, line: NOLINE });
    if (LOGO && LOGO.WORDMARK) {
      const lh = 0.22, lw = lh * LOGO.WM_AR;
      slide.addImage({ data: LOGO.WORDMARK, x: 12.95 - lw, y: 7.23, w: lw, h: lh });
    } else {
      slide.addText("Divine", { x: 12.15, y: 7.215, w: 0.95, h: 0.26, fontSize: 11, bold: true, italic: true, color: C.GOLDLT, fontFace: SCRIPT, align: "right", margin: 0 });
    }
    if (legend) {
      const items = [[C.G, "Concluído"], [C.A, "Em andamento"], [null, "Não iniciado"], [C.R, "Bloqueado"]];
      let x = 0.38;
      for (const [col, lab] of items) {
        if (col) slide.addShape("ellipse", { x, y: 7.28, w: 0.12, h: 0.12, fill: { color: col }, line: NOLINE });
        else slide.addShape("ellipse", { x, y: 7.28, w: 0.12, h: 0.12, fill: { color: C.WHITE }, line: { color: C.N, width: 1 } });
        slide.addText(lab, { x: x + 0.18, y: 7.235, w: 1.5, h: 0.22, fontSize: 8.5, bold: true, color: C.CREAMTXT, fontFace: FONT, margin: 0 });
        x += 0.18 + lab.length * 0.093 + 0.38;
      }
    }
  }

  function card(slide, x, y, w, h, name) {
    slide.addShape("roundRect", { rectRadius: 0.11, x, y, w, h, fill: { color: C.WHITE }, line: { color: "EADFC8", width: 0.75 },
      shadow: { type: "outer", color: "3E2419", opacity: 0.10, blur: 8, offset: 2, angle: 90 }, ...(name ? { objectName: name } : {}) });
  }

  /* ---------------- tabela de etapas ----------------
     Cada linha tem a altura que o texto pede (nome longo quebra em 2 linhas) e a tabela nunca passa do
     card: se não couber nem com a fonte mínima, as etapas seguintes vão para o slide de continuação.
     Devolve o índice da próxima etapa a mostrar (null = mostrou todas). */
  const COLW = [2.85, 0.72, 1.45, 1.00], HDR_H = 0.32, TAB_MIN = 8.5;
  function tabelaEtapas(s, etapas, ini, tx, ty, H) {
    const lista = etapas.slice(ini), n = lista.length, corpo = H - HDR_H;
    const cab = () => ["ETAPA", "STATUS", "RESPONSÁVEL", "PREVISTO"].map((t, i) => ({
      text: t, options: { fill: { color: C.CREAM2 }, color: C.CHOC3, fontSize: 8, bold: true, align: i === 1 || i === 3 ? "center" : "left", valign: "middle" },
    }));
    if (!n) {   // projeto sem etapas: só o cabeçalho da tabela, como sempre
      s.addTable([cab()], { x: tx, y: ty, w: 6.02, colW: COLW, rowH: [HDR_H], border: { type: "none" }, margin: [0.01, 0.03, 0.01, 0.07], fontFace: FONT });
      return null;
    }
    const fsMax = etapas.length > 11 ? 8.5 : 9.5;       // mesma regra de sempre para o tamanho normal
    // altura mínima de cada linha: maior número de linhas entre etapa, responsável e previsto
    const precisa = fs => lista.map((e, i) => {
      const nl = Math.max(quebra((ini + i + 1) + ". " + (e.n || ""), COLW[0] - 0.10, "b", fs).length,
        quebra(e.resp || "—", COLW[2] - 0.10, "r", fs).length, quebra(e.prev || "—", COLW[3] - 0.10, "r", fs).length);
      return nl * pt(fs * 1.36) + 0.07;
    });
    const soma = (b, nec, k) => nec.slice(0, k).reduce((a, x) => a + Math.max(b, x), 0);
    let fs = fsMax, nec, b, k = n;
    const b0 = Math.min(0.442, Math.max(0.30, 4.42 / Math.max(n, 1)));   // altura de sempre de uma linha simples
    for (;; fs -= 0.5) {
      nec = precisa(fs);
      const bMin = Math.max(0.26, pt(fs * 1.36) + 0.07);
      if (soma(b0, nec, n) <= corpo) { b = b0; break; }
      if (soma(bMin, nec, n) <= corpo) {                  // aperta as linhas simples até caber
        let lo = bMin, hi = b0;
        for (let it = 0; it < 30; it++) { const m = (lo + hi) / 2; if (soma(m, nec, n) <= corpo) lo = m; else hi = m; }
        b = lo; break;
      }
      if (fs - 0.5 < TAB_MIN) {                          // nem na fonte mínima: o resto continua no próximo slide
        b = bMin; k = 0;
        while (k < n && soma(b, nec, k + 1) <= corpo) k++;
        k = Math.max(1, k); break;
      }
    }
    const alt = nec.slice(0, k).map(x => Math.max(b, x));
    const rows = [cab()];
    lista.slice(0, k).forEach((e, j) => {
      const i = ini + j, f = i % 2 ? C.CREAM3 : C.WHITE;
      rows.push([
        { text: (i + 1) + ". " + (e.n || ""), options: { fill: { color: f }, color: C.CHOC, fontSize: fs, bold: true, align: "left", valign: "middle" } },
        { text: "", options: { fill: { color: f } } },
        { text: e.resp || "—", options: { fill: { color: f }, color: C.CHOC2, fontSize: fs, align: "left", valign: "middle" } },
        { text: e.prev || "—", options: { fill: { color: f }, color: C.CHOC2, fontSize: fs, align: "center", valign: "middle" } },
      ]);
    });
    s.addTable(rows, {
      x: tx, y: ty, w: 6.02, colW: COLW, rowH: [HDR_H].concat(alt),
      border: { type: "none" }, margin: [0.01, 0.03, 0.01, 0.07], fontFace: FONT,
    });
    let y = ty + HDR_H;
    const d = Math.min(0.235, b * 0.62);
    lista.slice(0, k).forEach((e, j) => { dot(s, tx + COLW[0] + COLW[1] / 2, y + alt[j] / 2, e.st, d); y += alt[j]; });
    return ini + k < etapas.length ? ini + k : null;
  }

  /* ---------------- cards de texto ----------------
     Pendências, Próximas ações e Observações dividem a altura da coluna conforme o conteúdo:
     card vazio fica compacto (só o título e o aviso) e o espaço vai para quem tem texto. A fonte vai de
     10,5 a 9,5 pt; se ainda não couber, o card mostra o que couber e o resto vai para a continuação. */
  const SEC = {
    pend:  { titulo: "Pendências", corT: C.AD, corI: C.A, sym: "!", vazio: "Nenhuma pendência", psa: 5 },
    acoes: { titulo: "Próximas ações", corT: C.GD, corI: C.G, sym: "→", vazio: "Nenhuma ação definida", psa: 5 },
    obs:   { titulo: "Observações e comentários", corT: C.CHOC, corI: C.GOLDLT, sym: "✎", vazio: "Sem observações", psa: 0, italic: true },
    orc:   { titulo: "Observações sobre o orçamento", corT: C.CHOC, corI: C.GOLD, sym: "$", vazio: "", psa: 0 },
  };
  const FS_MAX = 10.5, FS_MIN = 9.5, LSP = 1.3, TOPO = 0.62, BASE = 0.12, COMPACTO = 0.56, GAP = 0.14, MIN_CARD = 1.3;
  const lsp = fs => Math.round(fs * LSP * 2) / 2;   // entrelinha exata (pt): igual no PowerPoint e no teste

  function tituloCard(s, sec, x, y, h, nm, sufixo) {
    const ty = h ? y + (h - 0.26) / 2 : y + 0.21;     // h = card compacto: título centralizado
    iconCircle(s, x + 0.26, ty, sec.corI, sec.sym, nm);
    const t = sec.titulo + (sufixo || "");
    s.addText(t, { x: x + 0.63, y: ty + 0.015, w: largura(t, "s", 14) + 0.15, h: 0.26, fontSize: 14, bold: true, color: sec.corT, fontFace: SERIF, margin: 0, objectName: nm });
    return x + 0.63 + largura(t, "s", 14);
  }
  // coluna de cards; itens: [{ sec, paras }]. Devolve o que não coube (para a continuação).
  function colunaTextos(s, itens, x, y, w, H, grupo0, sufixo) {
    const tw = w - 0.57;
    const cheios = itens.filter(i => i.paras.length), nVazios = itens.length - cheios.length;
    const alturaTexto = (i, fs) => alturaParas(i.paras, tw, "r", fs, lsp(fs), i.sec.psa);
    let fs = FS_MAX, alt;
    if (!cheios.length) alt = [];
    else {
      const A = H - GAP * (itens.length - 1) - COMPACTO * nVazios;
      const nec = f => cheios.map(i => TOPO + BASE + alturaTexto(i, f));
      while (fs > FS_MIN && nec(fs).reduce((a, b) => a + b, 0) > A) fs -= 0.5;
      const ns = nec(fs), total = ns.reduce((a, b) => a + b, 0);
      if (total <= A) alt = ns.map(v => v + (A - total) / cheios.length);   // sobra dividida igualmente
      else {   // não cabe: os menores terminam aqui (se os maiores ainda ficarem com MIN_CARD); os demais dividem o resto
        alt = ns.slice(); let livre = A, j = 0;
        const ordem = ns.map((_, k) => k).sort((a, b) => ns[a] - ns[b]);
        for (; j < ordem.length && ns[ordem[j]] + (ordem.length - j - 1) * MIN_CARD <= livre; j++) livre -= ns[ordem[j]];
        for (let q = j; q < ordem.length; q++) { const k = ordem[q]; alt[k] = Math.min(ns[k], livre / (ordem.length - q)); livre -= alt[k]; }
      }
    }
    const resto = [];
    let yy = y;
    itens.forEach((i, k) => {
      const nm = "av|" + (grupo0 + k);
      if (!cheios.length) {                            // tudo vazio: cards do mesmo tamanho, com o aviso
        const h = (H - GAP * (itens.length - 1)) / itens.length;
        card(s, x, yy, w, h, nm); tituloCard(s, i.sec, x, yy, 0, nm, sufixo);
        s.addText(i.sec.vazio, { x: x + 0.36, y: yy + TOPO, w: tw, h: 0.3, fontSize: FS_MAX, italic: true, color: C.MUTE, fontFace: FONT, margin: 0, valign: "top", objectName: nm });
        yy += h + GAP; return;
      }
      if (!i.paras.length) {                           // vazio: compacto, só o título e o aviso
        card(s, x, yy, w, COMPACTO, nm);
        const fim = tituloCard(s, i.sec, x, yy, COMPACTO, nm, sufixo);
        s.addText(i.sec.vazio, { x: fim + 0.22, y: yy, w: Math.max(0.5, x + w - 0.2 - fim - 0.22), h: COMPACTO, fontSize: 10, italic: true, color: C.MUTE, fontFace: FONT, margin: 0, valign: "middle", objectName: nm });
        yy += COMPACTO + GAP; return;
      }
      const h = alt[cheios.indexOf(i)];
      const sobra = cardComTexto(s, i, x, yy, w, h, fs, nm, sufixo);
      if (sobra.length) resto.push({ sec: i.sec, paras: sobra });
      yy += h + GAP;
    });
    return resto;
  }
  // card com título e texto; devolve os parágrafos que não couberam
  function cardComTexto(s, i, x, y, w, h, fs, nm, sufixo) {
    const tw = w - 0.57;
    const [cabe, sobra] = divide(i.paras, tw, "r", fs, lsp(fs), i.sec.psa, h - TOPO - BASE + 0.001);
    card(s, x, y, w, h, nm); tituloCard(s, i.sec, x, y, 0, nm, sufixo);
    s.addText(trechos(cabe, C.CHOC2, i.sec.italic), { x: x + 0.36, y: y + TOPO, w: tw, h: h - TOPO - BASE, fontSize: fs, fontFace: FONT, margin: 0,
      lineSpacing: lsp(fs), paraSpaceAfter: i.sec.psa, valign: "top", objectName: nm });
    return sobra;
  }
  /* Continuação: os cards seguem em fluxo, de cima para baixo e da coluna esquerda para a direita, cada
     um com a altura do seu texto (10,5 pt). Só o card que chega ao fim da coluna continua na próxima. */
  function fluxoTextos(s, itens, colunas, y, H, sufixo) {
    const resto = itens.slice();
    let col = 0, yy = y, g = 1;
    while (resto.length && col < colunas.length) {
      const i = resto[0], { x, w } = colunas[col], livre = y + H - yy;
      const nec = TOPO + BASE + alturaParas(i.paras, w - 0.57, "r", FS_MAX, lsp(FS_MAX), i.sec.psa);
      if (nec <= livre) { cardComTexto(s, i, x, yy, w, nec, FS_MAX, "av|" + g++, sufixo); resto.shift(); yy += nec + GAP; continue; }
      if (livre >= TOPO + BASE + pt(lsp(FS_MAX)) * 3) {     // cabem ao menos 3 linhas: começa aqui
        const sobra = cardComTexto(s, i, x, yy, w, livre, FS_MAX, "av|" + g++, sufixo);
        resto[0] = { sec: i.sec, paras: sobra };
      }
      col++; yy = y;
    }
    return resto;
  }

  // cabeçalho "Status detalhado" + selo "X de Y concluídas" do card de etapas
  function cardEtapas(s, etapas, y, h, continua) {
    card(s, 0.35, y, 6.55, h);
    s.addText("Status detalhado" + (continua ? " (continuação)" : ""), { x: 0.62, y: y + 0.20, w: 4, h: 0.26, fontSize: 14, bold: true, color: C.CHOC, fontFace: SERIF, margin: 0 });
    if (continua) return;
    const ok = etapas.filter(e => e.st === "g").length, pct = etapas.length ? ok / etapas.length : 0;
    const bx = 4.30, by = y + 0.18;
    s.addShape("roundRect", { rectRadius: 0.15, x: bx, y: by, w: 2.40, h: 0.30, fill: { color: "EDF6EA" }, line: NOLINE });
    s.addShape("roundRect", { rectRadius: 0.04, x: bx + 0.14, y: by + 0.12, w: 0.80, h: 0.07, fill: { color: "CFE6C9" }, line: NOLINE });
    if (pct > 0) s.addShape("roundRect", { rectRadius: 0.04, x: bx + 0.14, y: by + 0.12, w: Math.max(0.07, 0.80 * pct), h: 0.07, fill: { color: C.G }, line: NOLINE });
    s.addText(ok + " de " + etapas.length + " concluídas", { x: bx + 1.02, y: by, w: 1.34, h: 0.30, fontSize: 9.5, bold: true, color: "1F6A25", fontFace: FONT, margin: 0, valign: "middle" });
  }

  // devolve o que ficou para a continuação: { etapasIni, resto }
  function slideAcompanhamento(pptx, p) {
    const s = pptx.addSlide();
    s.background = { color: C.CREAM };
    header(s, "ACOMPANHAMENTO DO PROJETO", p.nome || "[ Nome do Projeto ]", p.prioridade || "—", p.statusGeral || "PLANEJAMENTO");
    subband(s, p.resp, p.abertura, p.atualizado, p.linkPesquisa);

    // card esquerdo — status detalhado
    const etapas = p.etapas || [];
    cardEtapas(s, etapas, 1.62, 5.42, false);
    const etapasIni = tabelaEtapas(s, etapas, 0, 0.62, 2.18, 4.74);

    // coluna direita — entram em cascata (grupos 1, 2, 3)
    const resto = colunaTextos(s, [
      { sec: SEC.pend, paras: paraLista(p.pend) },
      { sec: SEC.acoes, paras: paraLista(p.acoes) },
      { sec: SEC.obs, paras: paraTexto(p.obs) },
    ], 7.10, 1.62, 5.85, 5.42, 1);

    footer(s, true);
    return { etapasIni, resto };
  }

  /* Slide de continuação: o que não coube (etapas e/ou textos) segue aqui, com o mesmo visual.
     Se ainda não couber, o build cria outro. Nada é cortado. */
  function slideContinuacao(pptx, o) {
    const s = pptx.addSlide();
    s.background = { color: C.CREAM };
    header(s, o.eyebrow + "  ·  CONTINUAÇÃO", o.titulo, o.prioridade, o.statusGeral);
    const y = 1.30, H = 7.04 - y;
    let etapasIni = null, resto = [];
    if (o.etapasIni != null) {
      cardEtapas(s, o.etapas, y, H, true);
      etapasIni = tabelaEtapas(s, o.etapas, o.etapasIni, 0.62, y + 0.56, H - 0.68);
      if (o.resto.length) resto = fluxoTextos(s, o.resto, [{ x: 7.10, w: 5.85 }], y, H, " (continuação)");
    } else {
      // pouco texto: um card na largura toda; muito texto: duas colunas, com linhas do mesmo
      // comprimento do slide principal (mais fáceis de ler na reunião)
      const meia = (12.63 - 0.2) / 2;
      const curto = i => alturaParas(i.paras, 12.06, "r", FS_MAX, lsp(FS_MAX), i.sec.psa) < 1.2;
      resto = fluxoTextos(s, o.resto, o.resto.every(curto) ? [{ x: 0.35, w: 12.63 }]
        : [{ x: 0.35, w: meia }, { x: 0.35 + meia + 0.2, w: meia }], y, H, " (continuação)");
    }
    footer(s, o.etapasIni != null);
    return { etapasIni, resto };
  }

  // galeria "justificada": respeita a proporção real de cada imagem (ar = larg/alt),
  // distribui em linhas e escala para caber na área WxH, centralizando. Sem distorção.
  function justifiedLayout(ars, W, H, gap) {
    const N = ars.length;
    if (!N) return [];
    const counts = (n, rows) => {
      const base = Math.floor(n / rows), extra = n % rows, c = [];
      for (let r = 0; r < rows; r++) c.push(base + (r < extra ? 1 : 0));
      return c;
    };
    let best = null;
    for (let rows = 1; rows <= N; rows++) {
      const cs = counts(N, rows);
      let idx = 0; const rowH = [];
      for (const k of cs) {
        let sum = 0; for (let j = 0; j < k; j++) sum += ars[idx + j];
        rowH.push((W - (k - 1) * gap) / sum); idx += k;
      }
      const gapsH = (rows - 1) * gap, sumH = rowH.reduce((a, b) => a + b, 0);
      const scale = sumH + gapsH > H ? (H - gapsH) / sumH : 1;
      let area = 0; idx = 0;
      for (let r = 0; r < rows; r++) { const h = rowH[r] * scale; for (let j = 0; j < cs[r]; j++) area += ars[idx + j] * h * h; idx += cs[r]; }
      if (!best || area > best.area) best = { rows, cs, rowH, scale, area };
    }
    const { rows, cs, rowH, scale } = best;
    const totalH = rowH.reduce((a, b) => a + b, 0) * scale + (rows - 1) * gap;
    const rects = []; let idx = 0, y = (H - totalH) / 2;
    for (let r = 0; r < rows; r++) {
      const k = cs[r], h = rowH[r] * scale;
      let rw = (k - 1) * gap; for (let j = 0; j < k; j++) rw += ars[idx + j] * h;
      let x = (W - rw) / 2;
      for (let j = 0; j < k; j++) { const w = ars[idx + j] * h; rects.push({ x, y, w, h }); x += w + gap; }
      idx += k; y += h + gap;
    }
    return rects;
  }

  function slideOrcamento(pptx, p, arMap) {
    const s = pptx.addSlide();
    s.background = { color: C.CREAM };
    header(s, "IMAGENS DO PRODUTO & ORÇAMENTO", p.nome || "[ Nome do Projeto ]");

    // ---- card de imagens (esquerda) — grupo 1 ----
    card(s, 0.35, 1.30, 7.55, 5.60, "av|1");
    iconCircle(s, 0.61, 1.52, C.GOLDLT, "◨", "av|1");
    s.addText("Imagens do produto", { x: 0.98, y: 1.535, w: 4.5, h: 0.26, fontSize: 14, bold: true, color: C.CHOC, fontFace: SERIF, margin: 0, objectName: "av|1" });

    const imgs = (p.imgs && p.imgs.length ? p.imgs : (p.img ? [p.img] : [])).slice(0, 6);
    const ax = 0.61, ay = 1.98, aw = 7.03, ah = 4.66, gap = 0.14;
    if (imgs.length) {
      const ars = imgs.map(im => (arMap && arMap[im]) || (4 / 3));   // proporção real de cada imagem
      const rects = justifiedLayout(ars, aw, ah, gap);
      imgs.forEach((im, i) => {
        const r = rects[i];
        const cx = ax + r.x, cy = ay + r.y;
        // moldura branca colada na proporção da imagem (sem distorção, sem sobra)
        s.addShape("roundRect", { rectRadius: 0.05, x: cx - 0.035, y: cy - 0.035, w: r.w + 0.07, h: r.h + 0.07, fill: { color: "FDFBF5" }, line: { color: C.LINE, width: 0.75 }, objectName: "av|1" });
        s.addImage({ data: im, x: cx, y: cy, w: r.w, h: r.h, objectName: "av|1" });
      });
    } else {
      s.addShape("roundRect", { rectRadius: 0.10, x: ax, y: ay, w: aw, h: ah, fill: { color: "FDFBF5" }, line: { color: C.GOLDLT, width: 1.25, dashType: "dash" }, objectName: "av|1" });
      const cx = ax + aw / 2;
      s.addShape("roundRect", { rectRadius: 0.18, x: cx - 0.38, y: 3.35, w: 0.76, h: 0.76, fill: { color: C.GOLDLT }, line: NOLINE, objectName: "av|1" });
      s.addShape("ellipse", { x: cx - 0.21, y: 3.49, w: 0.15, h: 0.15, fill: { color: C.WHITE }, line: NOLINE, objectName: "av|1" });
      s.addShape("triangle", { x: cx - 0.23, y: 3.68, w: 0.46, h: 0.32, fill: { color: C.WHITE }, line: NOLINE, objectName: "av|1" });
      s.addText("Espaço para imagens do produto", { x: ax, y: 4.30, w: aw, h: 0.3, fontSize: 13, bold: true, color: C.CHOC, align: "center", fontFace: FONT, margin: 0, objectName: "av|1" });
      s.addText("fotos, mockups, protótipos ou capturas de tela — até 6 por projeto", { x: ax, y: 4.62, w: aw, h: 0.28, fontSize: 9.5, italic: true, color: C.MUTE, align: "center", fontFace: FONT, margin: 0, objectName: "av|1" });
    }

    // ---- card orçamento (direita) — grupo 2 ----
    card(s, 8.10, 1.30, 4.90, 5.60, "av|2");
    iconCircle(s, 8.36, 1.52, C.GOLD, "$", "av|2");
    s.addText("Orçamento", { x: 8.73, y: 1.535, w: 3.5, h: 0.26, fontSize: 14, bold: true, color: C.CHOC, fontFace: SERIF, margin: 0, objectName: "av|2" });

    const o = p.orc || {};
    const fx = 8.38, fw = 4.34;
    // KPIs lado a lado
    const kw = (fw - 0.18) / 2;
    [["CUSTO ESTIMADO", o.estimado || "R$ —", C.CHOC, C.CREAM2, C.LINE],
     ["CUSTO REAL", o.real || "R$ —", C.GD, "EDF5EB", "CFE3CB"]].forEach(([lab, val, vc, bg, ln], i) => {
      const kx = fx + i * (kw + 0.18);
      s.addShape("roundRect", { rectRadius: 0.07, x: kx, y: 1.96, w: kw, h: 0.92, fill: { color: bg }, line: { color: ln, width: 0.75 }, objectName: "av|2" });
      s.addText(lab, { x: kx + 0.13, y: 2.08, w: kw - 0.2, h: 0.18, fontSize: 7.5, bold: true, color: C.MUTE, fontFace: FONT, margin: 0, charSpacing: 1, objectName: "av|2" });
      // valor: 16 pt (13 se longo, como sempre); se ainda não couber, diminui e quebra em até 2 linhas
      const vw = kw - 0.2;
      let vf = val.length > 14 ? 13 : 16;
      while (vf > 11 && largura(val, "b", vf) > vw) vf--;
      if (largura(val, "b", vf) <= vw) {
        s.addText(val, { x: kx + 0.13, y: 2.30, w: vw, h: 0.42, fontSize: vf, bold: true, color: vc, fontFace: FONT, margin: 0, valign: "middle", objectName: "av|2" });
      } else {
        vf = 11;
        while (vf > 8 && quebra(val, vw, "b", vf).length > 2) vf -= 0.5;
        s.addText(val, { x: kx + 0.13, y: 2.27, w: vw, h: 0.55, fontSize: vf, bold: true, color: vc, fontFace: FONT, margin: 0, valign: "middle", lineSpacing: lsp(vf) - 1, objectName: "av|2" });
      }
    });
    // campos: a caixa cresce com o texto (fonte 10,5 → 9,5 pt), em vez de vazar
    let fy = 3.08;
    for (const [lab, val] of [["FORNECEDOR(ES)", o.fornecedor || "—"], ["APROVAÇÃO", o.aprovacao || "—"]]) {
      const cw = fw - pt(20);   // margens internas (pptxgenjs: [esq, dir, base, topo]) = 10, 10, 3, 3 pt
      let cf = 10.5;
      while (cf > FS_MIN && quebra(val, cw, "b", cf).length > 1) cf -= 0.5;
      const nl = quebra(val, cw, "b", cf).length, ch = nl > 1 ? nl * pt(lsp(cf)) + pt(6) + 0.08 : 0.36;
      s.addText(lab, { x: fx, y: fy, w: fw, h: 0.18, fontSize: 8, bold: true, color: C.MUTE, fontFace: FONT, margin: 0, charSpacing: 1, objectName: "av|2" });
      s.addText(val, { shape: "roundRect", rectRadius: 0.055, x: fx, y: fy + 0.21, w: fw, h: ch, fill: { color: "FDFBF5" }, line: { color: C.LINE, width: 0.75 }, fontSize: cf, bold: true, color: C.CHOC2, align: "left", valign: "middle", margin: [10, 10, 3, 3], fontFace: FONT, objectName: "av|2",
        ...(nl > 1 ? { lineSpacing: lsp(cf) } : {}) });
      fy += 0.38 + ch;
    }
    // observações: usam o espaço restante; o que não couber vai para o slide de continuação
    s.addText("OBSERVAÇÕES SOBRE O ORÇAMENTO", { x: fx, y: fy + 0.02, w: fw, h: 0.18, fontSize: 8, bold: true, color: C.MUTE, fontFace: FONT, margin: 0, charSpacing: 1, objectName: "av|2" });
    const oh = 6.72 - (fy + 0.25);
    const ow = fw - pt(19), ohT = oh - pt(12);   // margens internas [esq, dir, base, topo] = 13, 6, 6, 6 pt
    const paras = paraTexto(o.obs);
    let of = 10;
    while (of > FS_MIN && alturaParas(paras, ow, "r", of, lsp(of), 0) > ohT) of -= 0.5;
    const [cabe, resto] = divide(paras, ow, "r", of, lsp(of), 0, ohT + 0.001);
    s.addText(cabe.length ? trechos(cabe, C.CHOC2) : "—", { shape: "roundRect", rectRadius: 0.07, x: fx, y: fy + 0.25, w: fw, h: oh, fill: { color: C.OBS_BG }, line: { color: C.OBS_LN, width: 0.75 }, fontSize: of, color: C.CHOC2, align: "left", valign: "top", margin: [13, 6, 6, 6], fontFace: FONT, objectName: "av|2",
      ...(cabe.length ? { lineSpacing: lsp(of) } : {}) });
    s.addShape("rect", { x: fx, y: fy + 0.25, w: 0.055, h: oh, fill: { color: C.GOLDLT }, line: NOLINE, objectName: "av|2" });

    footer(s, false);
    return { resto: resto.length ? [{ sec: SEC.orc, paras: resto }] : [] };
  }

  function slideCapa(pptx, ciclo) {
    const s = pptx.addSlide();
    s.background = { color: C.CHOC };
    if (CAPA && CAPA.BG) {
      s.addImage({ data: CAPA.BG, x: 0, y: 0, w: 13.333, h: 7.5 });
    } else {
      s.addShape("ellipse", { x: 10.4, y: -1.6, w: 4.6, h: 4.6, fill: { color: "4A2E1E" }, line: NOLINE });
      s.addShape("ellipse", { x: 11.5, y: 5.3, w: 3.4, h: 3.4, fill: { color: "472B1C" }, line: NOLINE });
    }
    s.addShape("rect", { x: 0, y: 7.34, w: 13.333, h: 0.16, fill: { color: C.GOLD }, line: NOLINE });
    s.addText("P & D   ·   P E S Q U I S A   &   D E S E N V O L V I M E N T O", { x: 0.95, y: 1.55, w: 10, h: 0.35, fontSize: 12, bold: true, color: C.GOLDLT, fontFace: FONT, margin: 0, objectName: "av|1" });
    s.addText("Acompanhamento\nde Projetos", { x: 0.92, y: 2.0, w: 11, h: 1.9, fontSize: 48, bold: true, color: C.WHITE, fontFace: SERIF, margin: 0, valign: "top", objectName: "av|2" });
    s.addText("Status do portfólio de novos produtos — andamento, pendências e próximos passos, projeto a projeto.", { x: 0.95, y: 4.05, w: 8.6, h: 0.75, fontSize: 15, color: C.CREAMTXT, fontFace: FONT, margin: 0, objectName: "av|3" });
    s.addText("Reunião  ·  " + (ciclo || ""), { shape: "roundRect", rectRadius: 0.26, x: 0.95, y: 5.0, w: 3.3, h: 0.52, fill: { color: C.CHOC }, line: { color: C.GOLD, width: 1.25 }, fontSize: 13, bold: true, color: "F4E6CC", align: "center", valign: "middle", margin: 0, fontFace: FONT, objectName: "av|4" });
    if (LOGO && LOGO.WORDMARK) {
      const lh = 1.0, lw = lh * LOGO.WM_AR;
      s.addImage({ data: LOGO.WORDMARK, x: 0.92, y: 5.85, w: lw, h: lh, objectName: "av|5" });
      s.addText("CHOCOLATE DE VERDADE", { x: 0.92, y: 6.95, w: lw, h: 0.3, fontSize: 9.5, bold: true, color: C.CREAMTXT, fontFace: FONT, margin: 0, align: "center", charSpacing: 3, objectName: "av|5" });
    } else {
      s.addText("Divine", { x: 0.92, y: 6.05, w: 4, h: 0.85, fontSize: 38, bold: true, italic: true, color: C.GOLDLT, fontFace: SCRIPT, margin: 0, objectName: "av|5" });
      s.addText("C H O C O L A T E   D E   V E R D A D E", { x: 0.98, y: 6.92, w: 5, h: 0.3, fontSize: 9.5, bold: true, color: C.CREAMTXT, fontFace: FONT, margin: 0, objectName: "av|5" });
    }
  }

  function slideObrigada(pptx) {
    const s = pptx.addSlide();
    s.background = { color: C.CHOC };
    if (CAPA && CAPA.BG) s.addImage({ data: CAPA.BG, x: 0, y: 0, w: 13.333, h: 7.5 });
    else {
      s.addShape("ellipse", { x: 10.4, y: -1.6, w: 4.6, h: 4.6, fill: { color: "4A2E1E" }, line: NOLINE });
      s.addShape("ellipse", { x: 11.5, y: 5.3, w: 3.4, h: 3.4, fill: { color: "472B1C" }, line: NOLINE });
    }
    s.addShape("rect", { x: 0, y: 7.34, w: 13.333, h: 0.16, fill: { color: C.GOLD }, line: NOLINE });
    s.addText("Muito obrigada!", { x: 0.92, y: 2.55, w: 11.5, h: 1.3, fontSize: 58, bold: true, color: C.WHITE, fontFace: SERIF, margin: 0, objectName: "av|1" });
    s.addText("Divine Chocolates · Pesquisa & Desenvolvimento", { x: 0.95, y: 3.95, w: 10, h: 0.4, fontSize: 15, color: C.CREAMTXT, fontFace: FONT, margin: 0, objectName: "av|2" });
    if (LOGO && LOGO.WORDMARK) {
      const lh = 0.9, lw = lh * LOGO.WM_AR;
      s.addImage({ data: LOGO.WORDMARK, x: 0.92, y: 5.55, w: lw, h: lh, objectName: "av|3" });
      s.addText("CHOCOLATE DE VERDADE", { x: 0.92, y: 6.52, w: lw, h: 0.3, fontSize: 9.5, bold: true, color: C.CREAMTXT, fontFace: FONT, margin: 0, align: "center", charSpacing: 3, objectName: "av|3" });
    }
  }

  // resumo dos projetos fora da pauta: pausados, finalizados e cancelados (só os nomes)
  // `nomes` = { pausados: [nomes], ... } que faltam mostrar; devolve o que não coube (continuação)
  function slideDemais(pptx, nomes, totais, continua) {
    const s = pptx.addSlide();
    s.background = { color: C.CREAM };
    header(s, "VISÃO GERAL DO PORTFÓLIO" + (continua ? "  ·  CONTINUAÇÃO" : ""), "Pausados, finalizados e cancelados");
    const cols = [
      ["pausados",    "Pausados",    C.N, C.ND, "‖"],
      ["finalizados", "Finalizados", C.G, C.GD, "✓"],
      ["cancelados",  "Cancelados",  C.R, C.R,  "×"],
    ];
    const gap = 0.2, x0 = 0.35, w = (12.63 - 2 * gap) / 3, y = 1.30, h = 5.60;
    const resto = {};
    cols.forEach(([id, titulo, cor, tc, sym], k) => {
      const nm = "av|" + (k + 1), x = x0 + k * (w + gap), itens = nomes[id] || [];
      resto[id] = [];
      if (continua && !itens.length) return;          // na continuação só aparecem as colunas que seguem
      card(s, x, y, w, h, nm);
      iconCircle(s, x + 0.26, y + 0.22, cor, sym, nm);
      s.addText(titulo + "  (" + totais[id] + ")" + (continua ? " · cont." : ""), { x: x + 0.63, y: y + 0.215, w: w - 0.8, h: 0.3, fontSize: 14, bold: true, color: tc, fontFace: SERIF, margin: 0, objectName: nm });
      const lx = x + 0.30, ly = y + 0.70, lw = w - 0.55, lh = h - 0.95;
      if (!itens.length) {
        s.addText("Nenhum projeto", { x: lx, y: ly, w: lw, h: 0.3, fontSize: 10.5, italic: true, color: C.MUTE, fontFace: FONT, margin: 0, objectName: nm });
        return;
      }
      // fonte pela altura real dos nomes (com as quebras), de 10,5 a 9,5 pt; o que não couber continua
      const paras = itens.map(t => ({ t, bullet: true })), l = f => Math.round(f * 1.25 * 2) / 2;
      let fs = FS_MAX;
      while (fs > FS_MIN && alturaParas(paras, lw, "r", fs, l(fs), 3) > lh) fs -= 0.5;
      const [cabe, sobra] = divide(paras, lw, "r", fs, l(fs), 3, lh + 0.001);
      // um nome nunca fica partido entre dois slides: se não coube inteiro, vai todo para o próximo
      let n = cabe.length;
      if (sobra.length && sobra[0].cont) n--;
      s.addText(trechos(paras.slice(0, n), C.CHOC2), { x: lx, y: ly, w: lw, h: lh, fontSize: fs, fontFace: FONT, margin: 0, lineSpacing: l(fs), paraSpaceAfter: 3, valign: "top", objectName: nm });
      resto[id] = itens.slice(n);
    });
    footer(s, false);
    return resto;
  }

  function build(PptxGenJS, state, arMap) {
    const pptx = new PptxGenJS();
    pptx.defineLayout({ name: "W16x9", width: 13.333, height: 7.5 });
    pptx.layout = "W16x9";
    pptx.author = "Divine Chocolates — P&D";
    pptx.title = "Acompanhamento de Projetos";
    slideCapa(pptx, state.ciclo);
    const g = agrupa(state.projects);
    // projetos em andamento: slides completos, na ordem de prioridade.
    // O que não couber num slide segue logo depois, em slides de continuação (limite de segurança: 20).
    const nome = p => p.nome || "[ Nome do Projeto ]";
    for (const { p } of g.ativos) {
      let r = slideAcompanhamento(pptx, p);
      for (let k = 0; k < 20 && (r.etapasIni != null || r.resto.length); k++) {
        r = slideContinuacao(pptx, { eyebrow: "ACOMPANHAMENTO DO PROJETO", titulo: nome(p), prioridade: p.prioridade || "—",
          statusGeral: p.statusGeral || "PLANEJAMENTO", etapas: p.etapas || [], etapasIni: r.etapasIni, resto: r.resto });
      }
      let o = slideOrcamento(pptx, p, arMap);
      for (let k = 0; k < 20 && o.resto.length; k++) {
        o = slideContinuacao(pptx, { eyebrow: "IMAGENS DO PRODUTO & ORÇAMENTO", titulo: nome(p), etapasIni: null, resto: o.resto });
      }
    }
    if (g.pausados.length || g.finalizados.length || g.cancelados.length) {
      const nomes = {}, totais = {};
      ["pausados", "finalizados", "cancelados"].forEach(id => { nomes[id] = g[id].map(({ p }) => p.nome || "(sem nome)"); totais[id] = g[id].length; });
      let resto = slideDemais(pptx, nomes, totais, false);
      for (let k = 0; k < 20 && Object.values(resto).some(v => v.length); k++) resto = slideDemais(pptx, resto, totais, true);
    }
    slideObrigada(pptx);
    return pptx;
  }

  return { build, STATUS_GERAL, justifiedLayout, GRUPOS, grupoDe, agrupa };
});
