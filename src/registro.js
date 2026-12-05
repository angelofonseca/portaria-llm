import { appendFile, mkdir } from "node:fs/promises";

export const ARQUIVO_LOG = new URL("../logs/perguntas.jsonl", import.meta.url);

export function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export async function registrar(pergunta, categoria) {
  const linha = JSON.stringify({ data: new Date().toISOString(), categoria, pergunta });
  try {
    await mkdir(new URL(".", ARQUIVO_LOG), { recursive: true });
    await appendFile(ARQUIVO_LOG, linha + "\n");
  } catch (erro) {
    console.error(`[registro] não consegui gravar: ${erro.message}`);
  }
}
