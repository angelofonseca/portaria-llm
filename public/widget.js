// Widget do assistente: botão flutuante + painel de chat para embutir em qualquer sistema.
//
//   <script src="https://SEU-ASSISTENTE/widget.js"></script>
//   <script>AssistenteRH.iniciar({ endpoint: "/api/meu-proxy", headers: () => ({ ... }) });</script>
//
// Sem endpoint, fala direto com o servidor de onde o widget veio (POST /api/pergunta).
// Em sistema com login, prefira um endpoint do próprio sistema que confira o usuário
// e repasse a pergunta: chamada direta deixa qualquer um gastar a cota da LLM.
//
// Cores: o site define as variáveis --assistente-* (elas atravessam o Shadow DOM).
(() => {
  if (window.AssistenteRH) return; // script incluído duas vezes

  // Endereço de onde o widget foi baixado, para o endpoint padrão.
  const origem = document.currentScript?.src ? new URL(document.currentScript.src).origin : location.origin;

  const PADRAO = {
    endpoint: `${origem}/api/pergunta`,
    headers: {}, // objeto ou função (chamada a cada pergunta, ex.: token que muda)
    titulo: "Assistente",
    subtitulo: "",
    boasVindas:
      "",
    sugestoes: [
      "O funcionário esqueceu de bater a saída. Como lanço?",
      "O colaborador bateu o ponto duas vezes. O que faço?",
      "O fiscal pediu os arquivos. O que entrego?",
    ],
    notaSemBase: "Isto não está na base do assistente. Procure o suporte do sistema ou o jurídico.",
    limite: 1000, // mesmo LIMITE_TEXTO do server.js
  };

  // ---------- Formatação: escapa TUDO antes (texto da LLM nunca vira HTML cru) ----------
  const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const escapar = (t) => String(t).replace(/[&<>"']/g, (c) => ESCAPES[c]);
  const emLinha = (l) =>
    l.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>");
  const ITEM = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/;

  function formatar(texto) {
    const blocos = [];
    let tag = null;
    let itens = [];
    const fecharLista = () => {
      if (tag) blocos.push(`<${tag}>${itens.map((i) => `<li>${i}</li>`).join("")}</${tag}>`);
      tag = null;
      itens = [];
    };
    for (const linha of escapar(texto.trim()).split("\n")) {
      const item = linha.match(ITEM);
      if (item) {
        const nova = /^\s*\d/.test(linha) ? "ol" : "ul";
        if (tag !== nova) fecharLista();
        tag = nova;
        itens.push(emLinha(item[1]));
      } else {
        fecharLista();
        if (linha.trim()) blocos.push(`<p>${emLinha(linha.replace(/^#+\s*/, ""))}</p>`);
      }
    }
    fecharLista();
    return blocos.join("");
  }

  // ---------- Estilo (isolado no Shadow DOM) ----------
  const CSS = `
    :host {
      --cor: var(--assistente-cor, #2563eb);
      --cor-texto: var(--assistente-cor-texto, #fff);
      --fundo: var(--assistente-fundo, #fff);
      --fundo-msg: var(--assistente-fundo-msg, #f5f7fa);
      --texto: var(--assistente-texto, #0f172a);
      --texto-suave: var(--assistente-texto-suave, #64748b);
      --borda: var(--assistente-borda, #d5dce5);
      --sugestao-fundo: var(--assistente-sugestao-fundo, #dbeafe);
      --sugestao-texto: var(--assistente-sugestao-texto, #1d4ed8);
      --inferior: var(--assistente-inferior, 1.5rem);
      --inferior-mobile: var(--assistente-inferior-mobile, 1rem);
      font-family: var(--assistente-fonte, system-ui, sans-serif);
    }
    * { box-sizing: border-box; }
    button { font-family: inherit; cursor: pointer; }
    .fab {
      position: fixed; right: 1.5rem; bottom: var(--inferior); z-index: 2147483000;
      width: 52px; height: 52px; border-radius: 999px; border: none;
      background: var(--cor); color: var(--cor-texto);
      box-shadow: 0 4px 14px rgba(0,0,0,.25);
      display: inline-flex; align-items: center; justify-content: center;
    }
    .fab:hover { filter: brightness(.92); }
    .painel {
      position: fixed; right: 1.5rem; bottom: var(--inferior); z-index: 2147483001;
      width: min(380px, calc(100vw - 3rem)); height: min(600px, calc(100vh - 3rem));
      background: var(--fundo); color: var(--texto);
      border: 1px solid var(--borda); border-radius: 1rem;
      box-shadow: 0 8px 28px rgba(0,0,0,.18);
      display: flex; flex-direction: column; overflow: hidden;
    }
    .topo {
      display: flex; align-items: flex-start; justify-content: space-between; gap: .5rem;
      padding: .875rem 1rem; border-bottom: 1px solid var(--borda);
    }
    h2 { margin: 0; font-size: 1rem; }
    .sub { margin: .125rem 0 0; font-size: .75rem; color: var(--texto-suave); }
    .acoes { display: flex; gap: .25rem; }
    .acoes button {
      background: none; border: none; color: var(--texto-suave);
      border-radius: .5rem; padding: .375rem .5rem; font-size: .75rem; font-weight: 600;
    }
    .acoes button:hover:not(:disabled) { background: var(--fundo-msg); color: var(--texto); }
    .mensagens { flex: 1; overflow-y: auto; padding: 1rem; display: flex; flex-direction: column; gap: .75rem; }
    .boas-vindas { margin: 0; font-size: .875rem; color: var(--texto-suave); }
    .sugestoes { display: flex; flex-direction: column; gap: .5rem; margin-top: .75rem; }
    .sugestao {
      text-align: left; border: none; border-radius: .5rem; padding: .5rem .75rem; font-size: .8125rem;
      background: var(--sugestao-fundo); color: var(--sugestao-texto);
    }
    .msg {
      max-width: 88%; padding: .625rem .875rem; border-radius: .875rem;
      font-size: .875rem; line-height: 1.45; overflow-wrap: anywhere;
    }
    .eu { align-self: flex-end; background: var(--cor); color: var(--cor-texto); white-space: pre-wrap; }
    .ia { align-self: flex-start; background: var(--fundo-msg); border: 1px solid var(--borda); }
    .ia p, .ia ul, .ia ol { margin: 0 0 .5rem; }
    .ia ul, .ia ol { padding-left: 1.25rem; }
    .ia > :last-child { margin-bottom: 0; }
    .pensando { color: var(--texto-suave); font-style: italic; }
    .erro { align-self: flex-start; background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
    .nota {
      margin: .5rem 0 0; padding: .375rem .5rem; font-size: .75rem; border-radius: .5rem;
      background: #fffbeb; color: #92400e;
    }
    form { border-top: 1px solid var(--borda); padding: .75rem 1rem; }
    textarea {
      width: 100%; resize: none; font: inherit; font-size: .875rem; color: var(--texto);
      background: var(--fundo); border: 1px solid var(--borda); border-radius: .5rem; padding: .5rem .625rem;
    }
    textarea:focus { outline: 2px solid var(--cor); outline-offset: -1px; }
    .rodape { display: flex; align-items: center; justify-content: space-between; margin-top: .5rem; }
    .contador { font-size: .7rem; color: var(--texto-suave); }
    .enviar {
      background: var(--cor); color: var(--cor-texto); border: none; border-radius: .5rem;
      padding: .4rem 1rem; font-size: .8125rem; font-weight: 600;
    }
    button:disabled { opacity: .5; cursor: not-allowed; }
    [hidden] { display: none !important; }
    @media (max-width: 639px) {
      .fab { right: 1rem; bottom: var(--inferior-mobile); }
      .painel { inset: 0; width: auto; height: auto; border: none; border-radius: 0; }
    }
  `;

  const ICONE_CHAT =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

  let host = null; // elemento na página; null = widget desligado

  function iniciar(opcoes = {}) {
    encerrar(); // iniciar de novo (ex.: outro usuário) recomeça limpo
    const o = { ...PADRAO, ...opcoes };

    host = document.createElement("div");
    host.setAttribute("data-assistente-rh", "");
    const raiz = host.attachShadow({ mode: "open" });
    raiz.innerHTML = `
      <style>${CSS}</style>
      <button class="fab" aria-label="Abrir: ${escapar(o.titulo)}" title="${escapar(o.titulo)}">${ICONE_CHAT}</button>
      <section class="painel" aria-label="${escapar(o.titulo)}" hidden>
        <header class="topo">
          <div><h2>${escapar(o.titulo)}</h2><p class="sub">${escapar(o.subtitulo)}</p></div>
          <div class="acoes">
            <button class="nova" hidden>Nova conversa</button>
            <button class="fechar" aria-label="Fechar">✕</button>
          </div>
        </header>
        <div class="mensagens" aria-live="polite">
          <div class="inicio">
            <p class="boas-vindas">${escapar(o.boasVindas)}</p>
            <div class="sugestoes">${o.sugestoes
              .map((s) => `<button class="sugestao">${escapar(s)}</button>`)
              .join("")}</div>
          </div>
        </div>
        <form>
          <textarea rows="2" maxlength="${Number(o.limite)}" placeholder="Escreva a sua dúvida…" aria-label="Sua pergunta"></textarea>
          <div class="rodape">
            <span class="contador">0/${Number(o.limite)}</span>
            <button class="enviar" type="submit" disabled>Enviar</button>
          </div>
        </form>
      </section>`;
    document.body.appendChild(host);

    const $ = (sel) => raiz.querySelector(sel);
    const fab = $(".fab");
    const painel = $(".painel");
    const lista = $(".mensagens");
    const inicio = $(".inicio");
    const campo = $("textarea");
    const enviarBtn = $(".enviar");
    const novaBtn = $(".nova");
    const contador = $(".contador");

    let sessao = crypto.randomUUID();
    let aguardando = false;

    const abrir = () => {
      fab.hidden = true;
      painel.hidden = false;
      campo.focus();
    };
    const fechar = () => {
      painel.hidden = true;
      fab.hidden = false;
      fab.focus();
    };
    const atualizar = () => {
      contador.textContent = `${campo.value.length}/${o.limite}`;
      enviarBtn.disabled = aguardando || !campo.value.trim();
      novaBtn.disabled = aguardando;
    };
    const adicionar = (classe, conteudo, html = false) => {
      const div = document.createElement("div");
      div.className = `msg ${classe}`;
      if (html) div.innerHTML = conteudo; // só com texto que já passou por formatar()
      else div.textContent = conteudo;
      lista.appendChild(div);
      lista.scrollTo({ top: lista.scrollHeight, behavior: "smooth" });
      return div;
    };

    async function perguntar(pergunta) {
      const limpa = pergunta.trim();
      if (!limpa || aguardando || limpa.length > o.limite) return;
      inicio.hidden = true;
      novaBtn.hidden = false;
      adicionar("eu", limpa);
      campo.value = "";
      aguardando = true;
      atualizar();
      const pensando = adicionar("ia pensando", "Pensando…");
      try {
        const headers = typeof o.headers === "function" ? await o.headers() : o.headers;
        const r = await fetch(o.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...headers },
          body: JSON.stringify({ sessao, pergunta: limpa }),
        });
        const dados = await r.json().catch(() => null);
        pensando.remove();
        if (!r.ok || typeof dados?.resposta !== "string") {
          // O servidor do assistente devolve { erro }; proxies costumam usar { error }.
          adicionar("erro", dados?.erro ?? dados?.error ?? "Não consegui falar com o assistente. Tente de novo.");
        } else {
          const msg = adicionar("ia", formatar(dados.resposta), true);
          if (dados.semBase) {
            const nota = document.createElement("p");
            nota.className = "nota";
            nota.textContent = o.notaSemBase;
            msg.appendChild(nota);
          }
        }
      } catch {
        pensando.remove();
        adicionar("erro", "Não consegui falar com o assistente. Verifique a conexão.");
      } finally {
        aguardando = false;
        atualizar();
        campo.focus();
      }
    }

    fab.addEventListener("click", abrir);
    $(".fechar").addEventListener("click", fechar);
    novaBtn.addEventListener("click", () => {
      lista.querySelectorAll(".msg").forEach((m) => m.remove());
      inicio.hidden = false;
      novaBtn.hidden = true;
      sessao = crypto.randomUUID(); // o assistente começa sem histórico
      campo.focus();
    });
    raiz.querySelectorAll(".sugestao").forEach((b) => b.addEventListener("click", () => perguntar(b.textContent)));
    $("form").addEventListener("submit", (e) => {
      e.preventDefault();
      perguntar(campo.value);
    });
    campo.addEventListener("input", atualizar);
    campo.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        perguntar(campo.value);
      }
    });
    painel.addEventListener("keydown", (e) => {
      if (e.key === "Escape") fechar();
    });
  }

  /** Remove o widget da página (ex.: no logout). */
  function encerrar() {
    host?.remove();
    host = null;
  }

  window.AssistenteRH = { iniciar, encerrar, formatar };
})();
