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

// O log só recebe perguntas sem resposta (src/resposta.js chama registrar() só nesse caso).
console.log(`Perguntas sem resposta na base: ${registros.length}\n`);

const grupos = new Map();
for (const r of registros) {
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
