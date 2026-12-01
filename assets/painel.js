/* Social Manager — navegação por abas, publicações, agenda e conexões. */
(() => {
  "use strict";

  const POSTS = [
    { produto: "Cafeteira Electrolux ECM25", rede: "TikTok", estado: "Rascunho", data: "—", hora: "18:00" },
    { produto: "Sanduicheira Electrolux ESG20", rede: "Instagram", estado: "Rascunho", data: "—", hora: "12:00" },
    { produto: "Monitor Gamer HQ32C180", rede: "YouTube", estado: "Rascunho", data: "—", hora: "20:00" },
    { produto: "Purificador PE12P", rede: "Facebook", estado: "Rascunho", data: "—", hora: "09:00" },
    { produto: "Cesto de Roupas Flow 50L", rede: "TikTok", estado: "Rascunho", data: "—", hora: "18:00" },
  ];

  const REDES = [
    { nome: "TikTok", via: "Composio · TIKTOK_UPLOAD_VIDEO e TIKTOK_PUBLISH_VIDEO", agenda: "Publicação pela API", estado: "Não conectada" },
    { nome: "Instagram", via: "Composio · INSTAGRAM_POST_IG_USER_MEDIA e PUBLISH", agenda: "Publicação pela API", estado: "Não conectada" },
    { nome: "Facebook", via: "Composio · FACEBOOK_CREATE_POST e CREATE_PHOTO_POST", agenda: "Agendada por scheduled_publish_time", estado: "Não conectada" },
    { nome: "Multi-rede", via: "Composio · UPLOAD_POST_ENQUEUE_POST e SCHEDULE_POST", agenda: "Uma chamada para todas as redes", estado: "Não conectada" },
    { nome: "YouTube", via: "YouTube Studio, feito à mão", agenda: "Manual, sem API", estado: "Manual" },
  ];

  const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  const HORAS = ["09:00", "12:00", "18:00", "20:00"];
  const DICAS = {
    TikTok: "18h às 21h rende mais para vídeo curto de produto.",
    Instagram: "12h e 19h concentram o maior alcance do dia.",
    Facebook: "9h e 13h funcionam melhor para público acima de 35 anos.",
    YouTube: "20h de quinta a domingo é a janela mais longa de exibição.",
  };

  const el = (tag, cls, txt) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  };
  const chip = (txt, variante) => el("span", "lm-chip" + (variante ? " " + variante : ""), txt);

  function linha(p) {
    const tr = el("tr");
    tr.append(el("td", null, p.produto));
    tr.append(el("td", null, p.rede));
    const td = el("td");
    td.append(chip(p.estado, p.estado === "Rascunho" ? "lm-chip--warning" : "lm-chip--success"));
    tr.append(td);
    tr.append(el("td", null, p.data));
    return tr;
  }

  function painel() {
    const corpo = document.getElementById("linhasPainel");
    corpo.replaceChildren(...POSTS.map(linha));
  }

  function publicacoes(filtro) {
    const corpo = document.getElementById("linhasPosts");
    const itens = POSTS.filter((p) => !filtro || p.rede === filtro);
    corpo.replaceChildren(...itens.map(linha));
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
    const redes = ["", ...new Set(POSTS.map((p) => p.rede))];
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
            dica.textContent = d + " às " + h + " — " + DICAS.TikTok;
          });
          cel.append(b);
        } else {
          const b = el("button", "lm-btn lm-btn--ghost lm-btn--sm", "livre");
          b.type = "button";
          b.setAttribute("aria-label", "Agendar " + d + " às " + h);
          b.addEventListener("click", () => {
            dica.textContent = d + " às " + h + " está livre. Na aplicação real, este clique abre o agendamento da publicação.";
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
      head.append(chip(r.estado, r.estado === "Manual" ? "" : "lm-chip--warning"));
      card.append(head);
      card.append(el("p", "lm-meta", r.via));
      card.append(el("p", "lm-meta", r.agenda));
      const pe = el("div", "lm-card__foot");
      const b = el("button", "lm-btn lm-btn--sm", r.estado === "Manual" ? "Abrir o YouTube Studio" : "Conectar");
      b.type = "button";
      b.addEventListener("click", () => {
        b.textContent = r.estado === "Manual"
          ? "Publicação manual: abra o Studio na aplicação"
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