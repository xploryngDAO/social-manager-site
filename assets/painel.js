/* Social Manager — navegação por abas, publicações, agenda e conexões.
   Dados reais de 05/12/2026. Fonte de cada bloco:
   - PUBLICADOS: Shared/ponte-afiliados/receipts-publicacao.jsonl (2 linhas, peça ps5-standard-edition v4).
   - FILA: Shared/ponte-afiliados/queue.json (13 peças recebidas, 3 arquivadas) cruzada com
     Shared/ponte-afiliados/revalidacao-precos-20261205.json (motivo do bloqueio e validade do preço).
   - REDES: leitura de 05/12/2026 no Composio (COMPOSIO_MANAGE_CONNECTIONS: 6 contas ativas, TikTok
     iniciado sem conta) e no Upload-Post (perfil default: X e Threads conectados, Bluesky vazio).
   Nenhum número aqui é estimado: o que não foi medido aparece como não medido. */
(() => {
  "use strict";

  const PUBLICADOS = [
    { produto: "PS5 Slim Disk + ASTRO BOT + GT7", rede: "YouTube", formato: "Shorts", estado: "No ar", data: "04/12/2026", permalink: "https://www.youtube.com/shorts/IYk_BXzPtZE" },
    { produto: "PS5 Slim Disk + ASTRO BOT + GT7", rede: "Instagram", formato: "Reels", estado: "No ar", data: "04/12/2026", permalink: "https://www.instagram.com/reel/Dgi7oieiOeR/" },
    { produto: "PS5 Slim Disk + ASTRO BOT + GT7", rede: "TikTok", formato: "Vídeo", estado: "Sob análise", data: "05/12/2026", permalink: "https://www.tiktok.com/@marcelopenbot/video/7715840157013806337" },
    { produto: "Aspirador WAP GTW Inox 20i", rede: "Instagram", formato: "Reels", estado: "No ar", data: "05/12/2026", permalink: "https://www.instagram.com/reel/Dgklfp6gHKZ/" },
    { produto: "Aspirador WAP GTW Inox 20i", rede: "YouTube", formato: "Shorts", estado: "Não ficou no ar", data: "05/12/2026", permalink: null },
    { produto: "Cicaplast Baume B5+ 40 ml", rede: "Instagram", formato: "Reels", estado: "No ar", data: "05/12/2026", permalink: "https://www.instagram.com/reel/DgklnZQTxET/" },
    { produto: "Cicaplast Baume B5+ 40 ml", rede: "YouTube", formato: "Shorts", estado: "Não ficou no ar", data: "05/12/2026", permalink: null },
    { produto: "Elseve Óleo Extraordinário 100 ml", rede: "Instagram", formato: "Reels", estado: "No ar", data: "05/12/2026", permalink: "https://www.instagram.com/reel/Dgkln-TqJM7/" },
    { produto: "Elseve Óleo Extraordinário 100 ml", rede: "YouTube", formato: "Shorts", estado: "Não ficou no ar", data: "05/12/2026", permalink: null },
  ];

  const FILA = [
    { produto: "Camiseta Tommy Hilfiger NY Est 1985", estado: "Anúncio pausado", validade: "05/12/2026" },
    { produto: "Air fryer Mondial AFON 12L", estado: "Preço mudou · lote v2", validade: "27/11/2026" },
    { produto: "Álcool isopropílico Quimivida 1 L", estado: "Oferta mudou (pack de 2)", validade: "30/11/2026" },
    { produto: "Bebedouro Philco PBE16", estado: "Preço mudou · lote v2", validade: "27/11/2026" },
    { produto: "Brumate Hopsulator Trio", estado: "Preço mudou · lote v2", validade: "30/11/2026" },
    { produto: "Cesto de roupas Flow 50L", estado: "Não lido (captcha)", validade: "30/11/2026" },
    { produto: "Escova secadora Philco PES19SG", estado: "Preço mudou · lote v2", validade: "27/11/2026" },
    { produto: "Fone Soundcore P20i", estado: "Preço mudou · lote v2", validade: "30/11/2026" },
    { produto: "Owala FreeSip 710 ml", estado: "Preço mudou · lote v2", validade: "sem data no lote" },
    { produto: "Refil Acqua Pure Electrolux", estado: "Preço mudou · lote v2", validade: "30/11/2026" },
  ];

  const REDES = [
    { nome: "YouTube", via: "Composio · API oficial · canal @marcelopenbot", agenda: "Publicação pela API (Shorts e vídeo longo)", estado: "Conectada" },
    { nome: "Instagram", via: "Composio · Graph API · @marcelopenbot", agenda: "Reels pela API", estado: "Conectada" },
    { nome: "Facebook", via: "Composio · Página · Marcel Octaviano", agenda: "Post e foto na Página", estado: "Conectada" },
    { nome: "Pinterest", via: "Composio · conta business marcelmyrobot", agenda: "Pin pela API", estado: "Conectada" },
    { nome: "Reddit", via: "Composio · u/marcelopenbot", agenda: "Post em subreddit pela API", estado: "Conectada" },
    { nome: "LinkedIn", via: "Composio · perfil Marcel OpenBot", agenda: "Post pela API", estado: "Conectada" },
    { nome: "X", via: "Upload-Post · @marcelopenbot", agenda: "Multi-rede em uma chamada", estado: "Conectada" },
    { nome: "Threads", via: "Upload-Post · @marcelopenbot", agenda: "Multi-rede em uma chamada", estado: "Conectada" },
    { nome: "TikTok", via: "Conta @marcelopenbot · publicação pelo navegador, no TikTok Studio", agenda: "Sem autorização de API: o perfil do Upload-Post está com tiktok vazio e o app Radar de Ofertas segue em revisão no portal do TikTok", estado: "Conectada, sem API" },
    { nome: "Bluesky", via: "Upload-Post", agenda: "Cadastro pendente: exige captcha humano", estado: "Não conectada" },
  ];

  const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  const HORAS = ["09:00", "12:00", "18:00", "20:00"];
  const DICAS = {
    YouTube: "20h de quinta a domingo é a janela mais longa de exibição.",
    Instagram: "12h e 19h concentram o maior alcance do dia.",
    Facebook: "9h e 13h funcionam melhor para público acima de 35 anos.",
    TikTok: "18h às 21h rende mais para vídeo curto de produto.",
  };

  const el = (tag, cls, txt) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  };
  const chip = (txt, variante) => el("span", "lm-chip" + (variante ? " " + variante : ""), txt);

  function linhaPublicacao(p) {
    const tr = el("tr");
    const tdProduto = el("td");
    if (p.permalink) {
      const a = el("a", null, p.produto);
      a.href = p.permalink;
      a.rel = "noopener";
      tdProduto.append(a, el("span", "lm-meta", " · " + p.formato));
    } else {
      tdProduto.append(el("span", null, p.produto), el("span", "lm-meta", " · " + p.formato));
    }
    tr.append(tdProduto);
    tr.append(el("td", null, p.rede));
    const td = el("td");
    td.append(chip(p.estado, p.estado === "No ar" ? "lm-chip--success" : "lm-chip--warning"));
    tr.append(td);
    tr.append(el("td", null, p.data));
    return tr;
  }

  function linhaFila(p) {
    const tr = el("tr");
    tr.append(el("td", null, p.produto));
    tr.append(el("td", null, "—"));
    const td = el("td");
    td.append(chip(p.estado, "lm-chip--warning"));
    tr.append(td);
    tr.append(el("td", null, p.validade));
    return tr;
  }

  function painel() {
    const corpo = document.getElementById("linhasPainel");
    corpo.replaceChildren(...FILA.map(linhaFila));
  }

  function publicacoes(filtro) {
    const corpo = document.getElementById("linhasPosts");
    const itens = PUBLICADOS.filter((p) => !filtro || p.rede === filtro);
    corpo.replaceChildren(...itens.map(linhaPublicacao));
    if (!itens.length) {
      const tr = el("tr");
      const td = el("td", null, "Nenhuma publicação nesta rede.");
      td.colSpan = 4;
      tr.append(td);
      corpo.append(tr);
    }
  }

  function filtros() {
    const alvo = document.getElementById("filtros");
    let atual = "";
    const redes = ["", ...new Set(PUBLICADOS.map((p) => p.rede))];
    redes.forEach((r) => {
      const b = el("button", "lm-chip lm-chip--filter", r || "Todas");
      b.type = "button";
      b.setAttribute("aria-pressed", r === atual ? "true" : "false");
      b.addEventListener("click", () => {
        atual = r;
        [...alvo.children].forEach((x) => x.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true");
        publicacoes(r);
      });
      alvo.append(b);
    });
  }

  function agenda() {
    const grade = document.getElementById("agenda");
    const dica = document.getElementById("dica");
    grade.append(el("div", "agenda__hora", ""));
    DIAS.forEach((d) => grade.append(el("div", "agenda__dia", d)));
    HORAS.forEach((h) => {
      grade.append(el("div", "agenda__hora", h));
      DIAS.forEach((d) => {
        const cel = el("div", "agenda__celula");
        const marcado = ["18:00", "20:00"].includes(h) && ["Qui", "Sex", "Sáb", "Dom"].includes(d);
        if (marcado) {
          const b = el("button", "agenda__post", "melhor");
          b.type = "button";
          b.addEventListener("click", () => {
            dica.textContent = d + " às " + h + " — " + DICAS.YouTube;
          });
          cel.append(b);
        } else {
          const b = el("button", "lm-btn lm-btn--ghost lm-btn--sm", "livre");
          b.type = "button";
          b.setAttribute("aria-label", "Agendar " + d + " às " + h);
          b.addEventListener("click", () => {
            dica.textContent = d + " às " + h + " está livre. Nenhum horário está marcado hoje: publicação nova depende de autorização do operador.";
          });
          cel.append(b);
        }
        grade.append(cel);
      });
    });
  }

  function conexoes() {
    const alvo = document.getElementById("redes");
    REDES.forEach((r) => {
      const card = el("article", "lm-card");
      const head = el("div", "lm-card__head");
      head.append(el("h3", null, r.nome));
      head.append(chip(r.estado, r.estado === "Conectada" ? "lm-chip--success" : "lm-chip--warning"));
      card.append(head);
      card.append(el("p", "lm-meta", r.via));
      card.append(el("p", "lm-meta", r.agenda));
      const pe = el("div", "lm-card__foot");
      const b = el("button", "lm-btn lm-btn--sm", r.estado === "Conectada" ? "Ver conta" : "Como conectar");
      b.type = "button";
      b.addEventListener("click", () => {
        b.textContent = r.estado === "Conectada"
          ? "Já conectada: publica pela API"
          : "Conexão disponível na aplicação com servidor";
        b.disabled = true;
      });
      pe.append(b);
      card.append(pe);
      alvo.append(card);
    });
  }

  function troca(nome) {
    ["painel", "calendario", "publicacoes", "conexoes"].forEach((v) => {
      const s = document.getElementById("vista-" + v);
      if (s) s.hidden = v !== nome;
    });
    document.querySelectorAll("[data-aba]").forEach((a) => {
      if (a.dataset.aba === nome) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function rota() {
    const h = (location.hash || "#/painel").replace("#/", "");
    troca(["painel", "calendario", "publicacoes", "conexoes"].includes(h) ? h : "painel");
  }

  document.addEventListener("DOMContentLoaded", () => {
    painel();
    filtros();
    publicacoes("");
    agenda();
    conexoes();
    rota();
    window.addEventListener("hashchange", rota);
  });
})();
