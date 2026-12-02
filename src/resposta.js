// A LLM como assistente de RH, presa a uma base de conhecimento sobre REP-P.
import { readdir, readFile } from "node:fs/promises";
import { chamarLLM } from "./llm.js";
import { registrar } from "./registro.js";

// A LLM não conhece as regras do NOSSO sistema: colocamos a base inteira no contexto.
const PASTA = new URL("../dados/ontime-rh/", import.meta.url);
const arquivos = (await readdir(PASTA)).filter((nome) => nome.endsWith(".md")).sort();
const textos = await Promise.all(arquivos.map((nome) => readFile(new URL(nome, PASTA), "utf8")));
const [instrucoes, ...base] = textos;

const SISTEMA = `${instrucoes.trim()}

### BASE
${base.map((t) => t.trim()).join("\n\n---\n\n")}`;

console.log(
  `[base] ${arquivos.length} arquivos, ${SISTEMA.length} caracteres, ~${Math.round(SISTEMA.length / 3.5)} tokens (estimativa)`
);

const MODO_TESTE = process.env.MODO_TESTE === "1";

const MARCADOR = /\*{0,2}\[SEM_BASE\]\*{0,2}\s*/g;
const RESERVA = /não (encontrei|encontra|consta)/i;

export function extrairSemBase(bruto) {
  const texto = bruto.replace(MARCADOR, "").trim();
  const temMarcador = bruto.includes("[SEM_BASE]");
  return { texto, semBase: temMarcador || RESERVA.test(texto) };
}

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
  let bruto;
  try {
    bruto = await chamarLLM(historico, { temperatura: 0.2, maxTokens: 900 });
  } catch (erro) {
    historico.pop();
    throw erro;
  }
  const { texto: resposta, semBase } = extrairSemBase(bruto);
  historico.push({ role: "assistant", content: resposta });

  if (semBase && !MODO_TESTE) registrar(pergunta);

  // Conversa longa = mais tokens por pedido. Descartamos as trocas mais antigas.
  while (historico.length > MAX_MENSAGENS + 1) {
    historico.splice(1, 2);
  }

  return { resposta, semBase };
}
