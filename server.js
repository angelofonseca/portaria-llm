// Servidor HTTP sem dependências: só módulos do próprio Node.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { responder } from "./src/resposta.js";

const PORTA = process.env.PORTA ?? 3000;
const LIMITE_TEXTO = 1000; // caracteres: texto grande = muitos tokens
const LIMITE_CORPO = 10_000; // bytes: folga para a pergunta + sessao, sem deixar encher a memória
const CORS_ORIGEM = process.env.CORS_ORIGEM ?? "*";

if (!process.env.OPENROUTER_API_KEY && !process.env.LLM_URL?.includes("localhost")) {
  console.warn("Aviso: OPENROUTER_API_KEY não definida. Copie .env.example para .env.");
}

const pagina = await readFile(new URL("./public/index.html", import.meta.url));

const servidor = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", CORS_ORIGEM);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.writeHead(204).end();
  }

  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(pagina);
  }

  if (req.method === "POST" && req.url === "/api/pergunta") {
    let corpo;
    try {
      corpo = await lerCorpo(req);
    } catch (erro) {
      if (erro.code !== "CORPO_GRANDE") return enviarJSON(res, 400, { erro: "Não consegui ler o pedido." });
      res.setHeader("Connection", "close"); // não lê o resto do corpo
      return enviarJSON(res, 413, { erro: "Pedido grande demais." });
    }
    let sessao, pergunta;
    try {
      ({ sessao, pergunta } = JSON.parse(corpo));
    } catch {
      return enviarJSON(res, 400, { erro: "Corpo inválido: envie JSON." });
    }
    if (typeof sessao !== "string" || !sessao || typeof pergunta !== "string" || !pergunta.trim()) {
      return enviarJSON(res, 400, { erro: "Envie sessao e pergunta." });
    }
    if (pergunta.length > LIMITE_TEXTO) {
      return enviarJSON(res, 400, { erro: `Pergunta acima de ${LIMITE_TEXTO} caracteres.` });
    }

    try {
      const { resposta, semBase } = await responder(sessao, pergunta.trim());
      return enviarJSON(res, 200, { resposta, semBase });
    } catch (erro) {
      console.error(erro.message);
      return enviarJSON(res, 502, { erro: "Não consegui falar com a LLM agora. Tente de novo." });
    }
  }

  res.writeHead(404).end();
});

servidor.listen(PORTA, () => {
  console.log(`Assistente de RH do OnTime rodando em http://localhost:${PORTA}`);
});

// Lê o corpo até LIMITE_CORPO. Passou disso, para de guardar e rejeita com
// code "CORPO_GRANDE" (sem limite, um POST gigante derrubaria o processo).
function lerCorpo(req) {
  return new Promise((ok, falha) => {
    const grande = () => Object.assign(new Error("corpo acima do limite"), { code: "CORPO_GRANDE" });
    if (Number(req.headers["content-length"]) > LIMITE_CORPO) return falha(grande());
    // Junta os pedaços como bytes e só converte no fim: um "ã" pode chegar
    // dividido entre dois pedaços e se corromper se cada um virar texto sozinho.
    const partes = [];
    let tamanho = 0;
    req.on("data", (parte) => {
      tamanho += parte.length;
      if (tamanho > LIMITE_CORPO) {
        req.removeAllListeners("data");
        req.resume(); // descarta o resto sem guardar
        return falha(grande());
      }
      partes.push(parte);
    });
    req.on("end", () => ok(Buffer.concat(partes).toString("utf8")));
    req.on("error", falha);
  });
}

function enviarJSON(res, status, objeto) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(objeto));
}
