// A LLM como assistente de RH, presa a uma base de conhecimento sobre REP-P.
import { readdir, readFile } from "node:fs/promises";
import { chamarLLM } from "./llm.js";

// A LLM não conhece as regras do NOSSO sistema: colocamos a base inteira no contexto.
// Todos os .md de dados/rep-p/ entram em ordem alfabética; o 00-instrucoes.md vem primeiro.
const PASTA = new URL("../dados/rep-p/", import.meta.url);
const arquivos = (await readdir(PASTA)).filter((nome) => nome.endsWith(".md")).sort();
const textos = await Promise.all(arquivos.map((nome) => readFile(new URL(nome, PASTA), "utf8")));
const [instrucoes, ...base] = textos;

const SISTEMA = `${instrucoes.trim()}

### BASE
${base.map((t) => t.trim()).join("\n\n---\n\n")}`;

// Cada pergunta reenvia a base inteira: o tamanho dela é o custo mínimo de cada pedido.
console.log(
  `[base] ${arquivos.length} arquivos, ${SISTEMA.length} caracteres, ~${Math.round(SISTEMA.length / 3.5)} tokens (estimativa)`
);

// Memória: a LLM não lembra de nada. Guardamos o histórico de cada sessão
// e mandamos a conversa inteira a cada pedido.
const conversas = new Map();
const MAX_MENSAGENS = 12; // janela: system + últimas 6 trocas

export async function responder(sessao, pergunta) {
  if (!conversas.has(sessao)) {
    conversas.set(sessao, [{ role: "system", content: SISTEMA }]);
  }
  const historico = conversas.get(sessao);
  historico.push({ role: "user", content: pergunta });

  let resposta;
  try {
    resposta = await chamarLLM(historico, { temperatura: 0.2, maxTokens: 900 });
  } catch (erro) {
    historico.pop(); // não deixa uma pergunta sem resposta no histórico
    throw erro;
  }
  historico.push({ role: "assistant", content: resposta });

  // Conversa longa = mais tokens por pedido. Descartamos as trocas mais antigas.
  while (historico.length > MAX_MENSAGENS + 1) {
    historico.splice(1, 2);
  }

  return resposta;
}
