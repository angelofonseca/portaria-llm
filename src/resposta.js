// A LLM como assistente de RH, presa a uma base de conhecimento sobre o OnTime e o REP-P.
import { readdir, readFile } from "node:fs/promises";
import { chamarLLM } from "./llm.js";
import { registrar } from "./registro.js";
import { buscar, indexar, montarTrechos, perguntaLegal } from "./busca.js";
import { classificar, RESPOSTAS_FIXAS } from "./classificacao.js";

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

export function montarSistema(pergunta, legal = perguntaLegal(pergunta)) {
  const trechos = montarTrechos(indice.secoes, buscar(indice, pergunta, { legal }), { legal });
  return `${instrucoes.texto.trim()}

A BASE abaixo traz só os trechos ligados à pergunta. Se eles não respondem, siga a regra do [SEM_BASE].

### BASE
${trechos || "(nenhum trecho encontrado)"}`;
}

const MODO_TESTE = process.env.MODO_TESTE === "1";

const MARCADOR = /\*{0,2}\[SEM_BASE\]\*{0,2}\s*/g;
// Reserva para quando o modelo esquece o marcador: só vale no INÍCIO da resposta
// (o prompt manda começar com "[SEM_BASE]" e dizer que não encontrou). No meio do
// texto, "não consta" pode ser parte de uma resposta certa ("a falta não consta
// como abonada até a aprovação") e geraria uma lacuna falsa.
const RESERVA = /^\W*não encontrei/i;

export function extrairSemBase(bruto) {
  const texto = bruto.replace(MARCADOR, "").trim();
  const temMarcador = bruto.includes("[SEM_BASE]");
  return { texto, semBase: temMarcador || RESERVA.test(texto) };
}

// Memória: a LLM não lembra de nada. Guardamos o histórico de cada sessão
// e mandamos a conversa a cada pedido. O prompt de sistema (com os trechos)
// é montado de novo a cada pergunta, então não fica no histórico.
const conversas = new Map(); // sessao → { historico, ultimoUso }
const MAX_MENSAGENS = 12; // últimas 6 trocas
// Cada abertura da página cria uma sessão nova: sem limpeza, o Map só cresceria.
export const SESSAO_EXPIRA_MS = 30 * 60 * 1000; // 30 min sem perguntas
export const MAX_SESSOES = 1000;

// O Map fica em ordem de último uso (a sessão usada vai para o fim), então as
// paradas há mais tempo estão no começo: basta remover do começo. Sessão
// expirada (inclusive a que está perguntando) recomeça com histórico vazio.
export function historicoDe(sessao, agora = Date.now()) {
  for (const [id, c] of conversas) {
    if (agora - c.ultimoUso <= SESSAO_EXPIRA_MS && conversas.size < MAX_SESSOES) break;
    conversas.delete(id);
  }
  const conversa = conversas.get(sessao) ?? { historico: [] };
  conversas.delete(sessao);
  conversas.set(sessao, { historico: conversa.historico, ultimoUso: agora });
  return conversa.historico;
}

export const totalSessoes = () => conversas.size;

export async function responder(sessao, pergunta) {
  const historico = historicoDe(sessao);

  const anterior = historico.findLast((m) => m.role === "user")?.content ?? "";

  const { categoria, precisaLei, origem } = await classificar(pergunta, anterior);
  console.log(`[classificação] ${categoria}${precisaLei ? " + lei" : ""} (${origem})`);

  // Saudação e fora do escopo têm resposta fixa: sem busca e sem a chamada grande.
  // Não entram no histórico, para um "obrigado" não virar a "pergunta anterior" da busca.
  const fixa = RESPOSTAS_FIXAS[categoria];
  if (fixa) {
    if (categoria === "fora_do_escopo" && !MODO_TESTE) registrar(pergunta, categoria);
    return { resposta: fixa, semBase: false, categoria };
  }

  // O modo legal decide só pela pergunta de agora: o seguimento não herda a lei.
  const sistema = montarSistema(`${pergunta} ${anterior}`, precisaLei || categoria === "legislacao");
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

  if (semBase && !MODO_TESTE) registrar(pergunta, categoria);

  // Conversa longa = mais tokens por pedido. Descartamos as trocas mais antigas.
  while (historico.length > MAX_MENSAGENS) {
    historico.splice(0, 2);
  }

  return { resposta, semBase, categoria };
}
