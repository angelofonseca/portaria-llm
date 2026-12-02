// Busca na base: em vez de mandar a base inteira (~13 mil tokens) a cada pergunta,
// mandamos só as seções que têm a ver com ela. Sem dependências: pontuação por
// palavras em comum, pesando mais as palavras raras (IDF) e as do título.
import { normalizar } from "./registro.js";

const LIMITE_CARACTERES = 9000; // ~2,5 mil tokens de base por pergunta
const MAX_SECOES = 6;
const MAX_CITADAS = 4; // artigos/FAQs citados pelas seções escolhidas
const PESO_TITULO = 2;

const PARADAS = new Set(
  ("a o as os um uma uns umas de do da dos das no na nos nas em ao aos para por pelo pela " +
    "com sem que se e ou mas como qual quais quando onde quem eu ele ela nos voce voces meu minha " +
    "seu sua isso esse essa este esta aqui ja nao sim mais menos muito pode posso preciso devo " +
    "fazer faco fez fiz tem ter ser foi sao era sobre ate entre depois antes ontem hoje " +
    "pediu pedir quer quero vou vai dar dou ficou").split(" ")
);

// Radical simples: "esqueceu" e "esquecimento" viram "esque".
function radicais(texto) {
  return normalizar(texto)
    .split(" ")
    .filter((p) => p.length > 2 && !PARADAS.has(p))
    .map((p) => p.slice(0, 5));
}

// Divide cada arquivo em seções "### ...". O cabeçalho do arquivo (título e avisos
// como "RESUMO FIEL") acompanha as seções escolhidas, uma vez por arquivo.
export function indexar(arquivos) {
  const secoes = [];
  for (const { nome, texto } of arquivos) {
    const [antes, ...partes] = texto.split(/^(?=### )/m);
    const cabecalho = antes
      .split("\n")
      .filter((l) => l.startsWith("# ") || /ATENÇÃO|RESUMO/.test(l))
      .join("\n");
    for (const parte of partes) {
      const titulo = parte.split("\n")[0].replace(/^### /, "");
      secoes.push({
        arquivo: nome,
        cabecalho,
        titulo,
        texto: parte.trim(),
        chave: chaveLegal(titulo),
        termosTitulo: new Set(radicais(titulo)),
        termos: contar(radicais(parte)),
      });
    }
  }
  const df = new Map();
  for (const s of secoes) for (const t of s.termos.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const idf = new Map([...df].map(([t, n]) => [t, Math.log(1 + secoes.length / n)]));
  return { secoes, idf };
}

function contar(lista) {
  const m = new Map();
  for (const t of lista) m.set(t, (m.get(t) ?? 0) + 1);
  return m;
}

// "FAQ MTE nº 56 (...)" → "faq56"; "Art. 82" → "art82". Só seções da lei têm chave.
function chaveLegal(titulo) {
  const faq = titulo.match(/^FAQ MTE nº (\d+)/);
  if (faq) return `faq${faq[1]}`;
  const art = titulo.match(/^Art\. (\d+)\b(?!.*resumo)/);
  return art ? `art${art[1]}` : null;
}

// Citações dentro de uma seção: "FAQ MTE nº 56", "FAQ MTE nº 24 e 25", "art. 82", "arts. 79 e 80".
export function citacoes(texto) {
  const chaves = [];
  for (const m of texto.matchAll(/FAQ MTE nº ([\d e,]+)/g)) {
    for (const n of m[1].match(/\d+/g)) chaves.push(`faq${n}`);
  }
  // Só artigos da Portaria: os da CLT, do Decreto e de outras leis não têm seção com
  // chave. A citação vale no próprio trecho, entre "(", ";" ou quebra de linha:
  // em "(CLT, art. 74, § 4º)" o 74 é da CLT; em "(art. 74, I; Decreto 10.854, art. 31)" o 74 é da Portaria.
  for (const m of texto.matchAll(/\barts?\. (\d+(?:\s*(?:,|e|a)\s*\d+)*)/gi)) {
    const inicio = Math.max(...["(", ";", "\n"].map((d) => texto.lastIndexOf(d, m.index)));
    const fins = [";", ")", "\n"].map((d) => texto.indexOf(d, m.index)).filter((i) => i >= 0);
    const trecho = texto.slice(inicio + 1, fins.length ? Math.min(...fins) : texto.length);
    if (/\bCLT\b|Decreto|\bLei\b/.test(trecho)) continue;
    for (const n of m[1].match(/\d+/g)) chaves.push(`art${n}`);
  }
  return chaves;
}

// Pergunta de "como fazer" dispensa a lei; ela só entra quando a pergunta é sobre
// permissão, obrigação ou lei, ou pede algo que pode ser proibido (apagar, editar...).
const INICIOS_LEGAIS = [
  "pode", "poss", "podem", "permit", "proib", "obrig", "precis", "devo", "deve", "lei", "legal",
  "portar", "clt", "faq", "artig", "fisca", "audit", "multa", "autua", "porque", "apaga", "edita",
  "altera",
];

export function perguntaLegal(pergunta) {
  const texto = normalizar(pergunta);
  if (texto.includes("por que")) return true;
  return texto.split(" ").some((p) => INICIOS_LEGAIS.some((inicio) => p.startsWith(inicio)));
}

const ehLei = (s) => /^9\d-lei-/.test(s.arquivo);

export function buscar({ secoes, idf }, pergunta, { legal = true } = {}) {
  const termos = [...new Set(radicais(pergunta))];
  const pontuadas = secoes
    .filter((s) => legal || !ehLei(s))
    .map((s) => {
      let pontos = 0;
      for (const t of termos) {
        const tf = s.termos.get(t);
        if (!tf) continue;
        const peso = idf.get(t);
        pontos += peso * (1 + Math.log(tf)) + (s.termosTitulo.has(t) ? PESO_TITULO * peso : 0);
      }
      return { s, pontos };
    })
    .filter((x) => x.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos);

  if (pontuadas.length === 0) return [];
  // Descarta o "rabo" de seções pouco ligadas à pergunta.
  const corte = pontuadas[0].pontos * 0.35;
  const escolhidas = [];
  let total = 0;
  for (const { s, pontos } of pontuadas) {
    if (escolhidas.length >= MAX_SECOES || pontos < corte) break;
    if (total + s.texto.length > LIMITE_CARACTERES) continue;
    escolhidas.push(s);
    total += s.texto.length;
  }
  if (!legal) return escolhidas;

  // Traz a fonte legal que as seções escolhidas citam (ex.: situação → FAQ nº 56).
  const porChave = new Map(secoes.filter((s) => s.chave).map((s) => [s.chave, s]));
  const citadas = [];
  for (const chave of new Set(escolhidas.flatMap((s) => citacoes(s.texto)))) {
    const s = porChave.get(chave);
    if (!s || escolhidas.includes(s) || citadas.length >= MAX_CITADAS) continue;
    if (total + s.texto.length > LIMITE_CARACTERES) continue;
    citadas.push(s);
    total += s.texto.length;
  }
  return [...escolhidas, ...citadas];
}

// Junta as seções por arquivo, na ordem da base, com o cabeçalho de cada arquivo.
// Sem o modo legal, tira das situações a linha "**Por quê:**" (o porquê da lei).
export function montarTrechos(secoes, escolhidas, { legal = true } = {}) {
  const ordem = new Map(secoes.map((s, i) => [s, i]));
  const porArquivo = new Map();
  for (const s of [...escolhidas].sort((a, b) => ordem.get(a) - ordem.get(b))) {
    if (!porArquivo.has(s.arquivo)) porArquivo.set(s.arquivo, [s.cabecalho]);
    const texto = legal ? s.texto : s.texto.replace(/^\*\*Por quê:\*\*.*$\n?/gm, "").trim();
    porArquivo.get(s.arquivo).push(texto);
  }
  return [...porArquivo.values()].map((partes) => partes.filter(Boolean).join("\n\n")).join("\n\n---\n\n");
}
