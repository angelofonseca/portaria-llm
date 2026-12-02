# Assistente de RH do OnTime · REP-P / Portaria 671

Chatbot para a equipe de **RH / departamento pessoal** que usa o **[OnTime](https://github.com/giangarima/GestaoPontoDigital)**, sistema de ponto do tipo **REP-P**. Ele explica **como fazer no sistema** (tratar dia em aberto, ajustar ou anular batida, escala, feriados, banco de horas, relatórios) e, quando ajuda, **por que** a lei exige assim. Usa **somente** a base em `dados/ontime-rh/` e cita a fonte: a tela do OnTime ou o artigo/FAQ.

Projeto derivado da Aula 2 de LLM (FIA). Sem dependências: só Node.

## Como funciona

A base tem ~9 mil tokens, mas **não vai inteira** para a LLM. A cada pergunta, `src/busca.js` escolhe as seções (`### ...`) mais ligadas a ela e manda só esses trechos: cerca de 1 a 2,5 mil tokens de prompt de sistema, contra ~13 mil quando a base ia inteira.

```
pergunta ──► src/busca.js (seções relevantes) ──► src/resposta.js (instruções + trechos + histórico) ──► src/llm.js ──► resposta
```

- **Busca sem dependências:** palavras em comum entre pergunta e seção, pesando mais as raras e as do título (IDF). Até 6 seções, limite de 9 mil caracteres.
- **Lei só quando pedida:** se a pergunta é sobre permissão, obrigação ou lei ("posso", "precisa", "fiscal", "apagar"...), os artigos e FAQs citados pelas seções vão junto, para a resposta citar a fonte. Em pergunta de "como fazer", a lei e as linhas "Por quê" das situações ficam de fora.
- **Seguimento:** a pergunta anterior da sessão entra na busca ("e se for no feriado?").
- Pergunta sem nenhuma seção relacionada vai sem trechos, e o modelo responde com `[SEM_BASE]`.
- `src/resposta.js` mostra no terminal o tamanho total da base e, a cada pergunta, os tokens estimados do prompt (`[busca]`).
- `src/llm.js` mostra no terminal os tokens **reais** de cada chamada.

## Casos de uso

Formato da base: **situação → o que fazer no OnTime → por quê**. A lista completa (24 situações) está em `dados/ontime-rh/60-situacoes-frequentes.md`. Exemplos:

**1. Funcionário esqueceu de bater o ponto**
> "O João esqueceu de registrar a saída ontem. Como eu lanço?"

Dias em aberto → **Tratar** → **+** no dia → tipo, horário real e motivo. A marcação original nunca é alterada e a jornada precisa fechar em pares. *Fontes: OnTime › Dias em aberto / Ajustes; art. 82, parágrafo único; FAQ MTE nº 56.*

**2. Clique duplicado**
> "O colaborador bateu duas vezes seguidas sem querer."

Ajustes → clique na batida repetida → motivo → **Anular** (dá para **Reverter anulação** depois). *Fontes: OnTime › Ajustes; art. 74, IV; art. 82.*

**3. "Quero apagar a marcação"**
> "Posso apagar uma marcação que o funcionário fez errado?"

Não: o sistema não pode permitir alterar o que o empregado registrou. O caminho é **Ajustar marcação** ou **Anular**, com motivo. *Fontes: art. 74, IV; Decreto 10.854, art. 31.*

**4. Lançar hora extra pelo sistema**
> "O gestor pediu para incluir 2h extras da equipe."

Não. O colaborador bate a saída real e o extra aparece sozinho no espelho e no banco de horas. *Fontes: FAQ MTE nº 55; art. 82.*

**5. Escala 12x36 e feriado com equipe reduzida**
> "Como cadastro uma escala 12x36?" · "A loja abre no feriado municipal com metade da equipe."

Escala de folga → nome do colaborador → sequência `TF`. Feriados → botão do feriado → marque quem trabalha → **Salvar escala**. *Fontes: OnTime › Escala de folga / Feriados.*

**6. Folga compensatória**
> "Como dou uma folga para compensar o banco?"

Banco de horas → extrato → **Lançar folga compensatória**. *Fonte: OnTime › Banco de horas.*

**7. Fiscalização**
> "O auditor-fiscal pediu os arquivos."

Relatórios → **Baixar AFD** (entrega imediata), AEJ e espelhos (prazo mínimo de dois dias), Atestado Técnico assinado; rode a Auditoria antes. *Fontes: OnTime › Relatórios / Auditoria; art. 81, § 2º; art. 85; art. 89.*

### O que o assistente não faz

- **Ver dados da empresa:** ele não acessa o banco do OnTime. "Quantas horas a Ana fez?" → indica a tela (Relatórios, Banco de horas).
- **Cálculos de folha e valores em reais:** explica como o OnTime apura as horas, mas não calcula folha.
- **Temas fora do controle de jornada:** rescisão, CTPS, integrações etc. Ele responde que não encontrou na base.
- **Dúvidas sobre REP-C (relógio físico) ou REP-A:** ele lembra que o sistema é REP-P.
- **Substituir o jurídico:** em caso de autuação ou processo, ele recomenda validar com o jurídico.

## Base de conhecimento (`dados/ontime-rh/`)

Os arquivos são lidos em ordem alfabética: primeiro o uso do OnTime, depois a lei como apoio.

| Arquivo | Conteúdo | Fonte |
|---|---|---|
| `00-instrucoes.md` | Papel e regras do assistente (edite aqui o comportamento) | — |
| `10-visao-geral.md` | O que é o OnTime, perfis, menu e glossário em linguagem de RH | Telas e documentação do OnTime |
| `20-dia-a-dia.md` | Dashboard, Dias em aberto, Ajustes (incluir, corrigir, anular, reverter), Justificativas | idem |
| `30-cadastros.md` | Empresa, Colaboradores, Departamentos, Jornadas, Escala de folga, Férias, Feriados | idem |
| `40-calculos.md` | Como o OnTime apura: pares, tolerância, hora noturna, extras, faltas, banco de horas | idem |
| `50-relatorios-fiscalizacao.md` | Espelho, consolidado, AFD, AEJ, Atestado, comprovante, Auditoria e roteiro de fiscalização | idem |
| `60-situacoes-frequentes.md` | 24 situações: o que fazer no OnTime + por quê | idem + lei |
| `90-lei-portaria-671.md` | Portaria 671, Cap. V, Seção IV: **resumo fiel** dos artigos úteis ao RH com REP-P (frases-chave literais entre aspas) | [Portaria compilada em 21/07/2026](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/legislacao/portarias-1/portarias-vigentes-3/WORDPortarian671de8denovembrode2021compilada21.07.2026.pdf) |
| `91-lei-faq-mte.md` | 13 itens do FAQ oficial em **resumo fiel**, com a numeração original | [Perguntas e Respostas – MTE](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/fiscalizacao-do-trabalho/Perguntas%20e%20Respostas%20REP) |
| `92-lei-decreto-clt.md` | Decreto 10.854/2021 arts. 31–32 e CLT art. 74, em **resumo** (com trechos literais entre aspas) | [Decreto](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/decreto/d10854.htm) · [CLT](https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm) |

**Quando o OnTime mudar** (tela nova, botão renomeado), atualize o arquivo `10`–`60` correspondente: os nomes de telas e botões na base precisam ser os mesmos da interface.

Base montada em 02/12/2026. **Atualize** quando o MTE publicar nova compilação da Portaria 671 ou novos itens no FAQ: confira a data na [página do REP](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/fiscalizacao-do-trabalho/rep) e edite o `.md` correspondente.

## Rodar

Requer Node 20.6 ou superior (usa `--env-file`).

```bash
cp .env.example .env      # no Windows: copy .env.example .env
# edite .env e coloque a OPENROUTER_API_KEY
npm start                 # abre em http://localhost:3000
npm run teste             # perguntas de RH + fora do tema + injeção de prompt
```

Use um modelo com contexto de **32k tokens ou mais** (veja `.env.example`). O `openrouter/free` sorteia o modelo e pode cair em um de 8k, que não comporta a base.

## API (para o sistema de ponto)

`POST /api/pergunta`

```bash
curl -X POST http://localhost:3000/api/pergunta \
  -H 'Content-Type: application/json' \
  -d '{"sessao":"usuario-123","pergunta":"O funcionário esqueceu de bater o ponto. O que fazer?"}'
```

Resposta: `{ "resposta": "...", "semBase": false }`. Erros: `400 { "erro": "..." }` (entrada inválida) ou `502 { "erro": "..." }` (falha na LLM).

- `sessao`: um id por usuário/conversa. O servidor guarda as últimas 6 trocas em memória (perde ao reiniciar).
- `pergunta`: até 1000 caracteres.
- `semBase`: `true` quando a base não tinha a resposta. O sistema de ponto pode usar isso para oferecer "falar com o jurídico".
- CORS: defina `CORS_ORIGEM` no `.env` com o endereço do sistema de ponto.

## Lacunas da base (`npm run lacunas`)

Só as perguntas que a base **não** soube responder são registradas, em `logs/perguntas.jsonl` (data e pergunta). As respondidas não são gravadas. Para ver o que falta na base:

```bash
npm run lacunas
```

```
Perguntas sem resposta na base: 6

Lacunas (o que acrescentar aos .md de dados/ontime-rh/):
    4x  2026-12-10  Como calcular o adicional noturno no espelho?
    2x  2026-12-09  O banco de horas precisa de acordo escrito?
```

Use a lista para decidir o que acrescentar aos `.md` (por exemplo, uma situação nova em `60-situacoes-frequentes.md`, um item do FAQ ou um artigo da CLT). Para detectar essas perguntas, o modelo começa a resposta com o marcador `[SEM_BASE]` (regra 7 de `00-instrucoes.md`), que o código remove antes de devolvê-la.

> **LGPD:** as perguntas do RH podem conter nomes de funcionários. Por isso só as perguntas sem resposta são gravadas e o id da sessão não é guardado. Mesmo assim, a pasta `logs/` não deve ser versionada nem compartilhada (já está no `.gitignore`). Apague-a depois de atualizar a base.

`npm run teste` não grava no log (`MODO_TESTE`), para as perguntas de teste não aparecerem no relatório.

## Estrutura

```
server.js          rotas HTTP: GET / e POST /api/pergunta
src/llm.js         chamarLLM(): fetch para a API + log de tokens
src/busca.js       indexar()/buscar(): escolhe as seções da base para cada pergunta
src/resposta.js    responder(): trechos da base + memória por sessão
src/registro.js    log das perguntas sem resposta (logs/perguntas.jsonl)
scripts/lacunas.js relatório do que falta na base (npm run lacunas)
dados/ontime-rh/   base de conhecimento (.md): uso do OnTime + lei
public/index.html  interface do chat
testes.js          testes sem LLM + perguntas com a fonte esperada
```

> Este assistente não substitui orientação jurídica.
