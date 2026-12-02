// A LLM como assistente de RH, presa a uma base de conhecimento sobre o OnTime e o REP-P.
import { readdir, readFile } from "node:fs/promises";
import { chamarLLM } from "./llm.js";
import { registrar } from "./registro.js";
import { buscar, indexar, montarTrechos, perguntaLegal } from "./busca.js";

// A LLM não conhece as regras do NOSSO sistema: colocamos a base no contexto.
// Mandar a base inteira custava ~13 mil tokens por pergunta. Agora a busca
// escolhe só as seções ligadas à pergunta (src/busca.js).
const PASTA = new URL("../dados/ontime-rh/", import.meta.url);
const nomes = (await readdir(PASTA)).filter((nome) => nome.endsWith(".md")).sort();
const arquivos = await Promise.all(
  nomes.map(async (nome) => ({ nome, texto: await readFile(new URL(nome, PASTA), "utf8") }))
);
const [instrucoes, ...base] = arquivos;
const indice = indexar(base);

const totalBase = base.reduce((soma, a) => soma + a.texto.length, 0);
console.log(
  `[base] ${base.length} arquivos, ${indice.secoes.length} seções, ~${Math.round(totalBase / 3.5)} tokens no total (só os trechos da pergunta vão para a LLM)`
);

// `pergunta` é o texto da busca (pode incluir a pergunta anterior); `atual` decide
// se a lei entra: só a pergunta de agora, para o seguimento não herdar o modo legal.
export function montarSistema(pergunta, atual = pergunta) {
  const legal = perguntaLegal(atual);
  const trechos = montarTrechos(indice.secoes, buscar(indice, pergunta, { legal }), { legal });
  return `${instrucoes.texto.trim()}

A BASE abaixo traz só os trechos ligados à pergunta. Se eles não respondem, siga a regra do [SEM_BASE].

### BASE
${trechos || "(nenhum trecho encontrado)"}`;
}

const MODO_TESTE = process.env.MODO_TESTE === "1";

const MARCADOR = /\*{0,2}\[SEM_BASE\]\*{0,2}\s*/g;
const RESERVA = /não (encontrei|encontra|consta)/i;

export function extrairSemBase(bruto) {
  const texto = bruto.replace(MARCADOR, "").trim();
  const temMarcador = bruto.includes("[SEM_BASE]");
  return { texto, semBase: temMarcador || RESERVA.test(texto) };
}

// Memória: a LLM não lembra de nada. Guardamos o histórico de cada sessão
// e mandamos a conversa a cada pedido. O prompt de sistema (com os trechos)
// é montado de novo a cada pergunta, então não fica no histórico.
const conversas = new Map();
const MAX_MENSAGENS = 12; // últimas 6 trocas

export async function responder(sessao, pergunta) {
  if (!conversas.has(sessao)) conversas.set(sessao, []);
  const historico = conversas.get(sessao);

  // A pergunta anterior entra na busca para perguntas de seguimento ("e no feriado?").
  const anterior = historico.findLast((m) => m.role === "user")?.content ?? "";
  const sistema = montarSistema(`${pergunta} ${anterior}`, pergunta);
  console.log(`[busca] ~${Math.round(sistema.length / 3.5)} tokens de sistema nesta pergunta`);

  historico.push({ role: "user", content: pergunta });
  let bruto;
  try {
    bruto = await chamarLLM([{ role: "system", content: sistema }, ...historico], {
      temperatura: 0.2,
      maxTokens: 600,
    });
  } catch (erro) {
    historico.pop();
    throw erro;
  }
  const { texto: resposta, semBase } = extrairSemBase(bruto);
  historico.push({ role: "assistant", content: resposta });

  if (semBase && !MODO_TESTE) registrar(pergunta);

  // Conversa longa = mais tokens por pedido. Descartamos as trocas mais antigas.
  while (historico.length > MAX_MENSAGENS) {
    historico.splice(0, 2);
  }

  return { resposta, semBase };
}
