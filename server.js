// Servidor HTTP sem dependências: só módulos do próprio Node.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { responder } from "./src/resposta.js";

const PORTA = process.env.PORTA ?? 3000;
const LIMITE_TEXTO = 1000; // caracteres: texto grande = muitos tokens
const CORS_ORIGEM = process.env.CORS_ORIGEM ?? "*"; // quem pode chamar a API pelo navegador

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
    let sessao, pergunta;
    try {
      ({ sessao, pergunta } = JSON.parse(await lerCorpo(req)));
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
      const resposta = await responder(sessao, pergunta.trim());
      return enviarJSON(res, 200, { resposta });
    } catch (erro) {
      console.error(erro.message);
      return enviarJSON(res, 502, { erro: "Não consegui falar com a LLM agora. Tente de novo." });
    }
  }

  res.writeHead(404).end();
});

servidor.listen(PORTA, () => {
  console.log(`Assistente REP-P rodando em http://localhost:${PORTA}`);
});

function lerCorpo(req) {
  return new Promise((ok, falha) => {
    let corpo = "";
    req.on("data", (parte) => (corpo += parte));
    req.on("end", () => ok(corpo));
    req.on("error", falha);
  });
}

function enviarJSON(res, status, objeto) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(objeto));
}
