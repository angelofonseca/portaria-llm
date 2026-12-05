import { readFile } from "node:fs/promises";
import { ARQUIVO_LOG, normalizar } from "../src/registro.js";

let linhas;
try {
  linhas = (await readFile(ARQUIVO_LOG, "utf8")).split("\n").filter(Boolean);
} catch {
  console.log("Nenhuma pergunta registrada ainda (logs/perguntas.jsonl não existe).");
  process.exit(0);
}

const registros = linhas.flatMap((l) => {
  try { return [JSON.parse(l)]; } catch { return []; }
});

const foraDoEscopo = registros.filter((r) => r.categoria === "fora_do_escopo");
const lacunas = registros.filter((r) => r.categoria !== "fora_do_escopo");
console.log(`Perguntas sem resposta na base: ${lacunas.length}`);
console.log(`Perguntas fora do escopo (não são lacunas): ${foraDoEscopo.length}\n`);

const grupos = new Map();
for (const r of lacunas) {
  const chave = normalizar(r.pergunta);
  const g = grupos.get(chave) ?? { pergunta: r.pergunta, vezes: 0, ultima: r.data };
  g.vezes++;
  if (r.data > g.ultima) g.ultima = r.data;
  grupos.set(chave, g);
}

if (!grupos.size) {
  console.log("Nenhuma lacuna: todas as perguntas foram respondidas pela base.");
} else {
  console.log("Lacunas (o que acrescentar aos .md de dados/ontime-rh/):");
  for (const g of [...grupos.values()].sort((a, b) => b.vezes - a.vezes)) {
    console.log(`  ${String(g.vezes).padStart(3)}x  ${g.ultima.slice(0, 10)}  ${g.pergunta}`);
  }
}

if (foraDoEscopo.length) {
  console.log("\nFora do escopo (mais recentes):");
  for (const r of foraDoEscopo.slice(-10)) console.log(`       ${r.data.slice(0, 10)}  ${r.pergunta}`);
}
