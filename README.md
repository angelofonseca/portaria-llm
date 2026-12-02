# Assistente REP-P · Portaria MTP 671/2021

Chatbot para a equipe de **RH / departamento pessoal** que usa um sistema de ponto do tipo **REP-P**. Ele tira dúvidas de conformidade (marcação esquecida, horas extras, comprovante, espelho de ponto, AEJ, fiscalização) usando **somente** a base em `dados/rep-p/` e cita a fonte de cada resposta.

Projeto derivado da Aula 2 de LLM (FIA). Sem dependências: só Node.

## Como funciona

A base inteira (~10 mil tokens; 9.780 medidos com o Nemotron) vai no prompt de sistema a cada pergunta. Não há busca: é o mesmo padrão "base no contexto" da aula, só que com arquivos oficiais.

```
pergunta ──► src/resposta.js (instruções + base + histórico da sessão) ──► src/llm.js ──► resposta
```

- `src/resposta.js` lê todos os `.md` de `dados/rep-p/` em ordem alfabética e mostra no terminal o tamanho estimado da base.
- `src/llm.js` mostra no terminal os tokens **reais** de cada chamada.

## Casos de uso

Situações do dia a dia do RH em que o assistente ajuda. As respostas resumidas abaixo vêm da própria base e o assistente cita a fonte.

### Tratamento do ponto

**1. Funcionário esqueceu de bater o ponto**
> "O João esqueceu de registrar a saída ontem. Posso lançar a marcação?"

Sim, pelo programa de tratamento, como complemento de omissão. A marcação original nunca é alterada. A jornada precisa fechar em pares (entrada/saída): marcações ímpares no AEJ são passíveis de autuação. *Fontes: art. 82, parágrafo único; FAQ MTE nº 56.*

**2. Lançar hora extra pelo tratamento**
> "O gestor pediu para incluir 2h extras da equipe pelo sistema. Pode?"

Não. A empresa não pode inserir marcações para contabilizar horas extras. O empregado registra a saída real ao fim do trabalho, e só marca de novo se houver um intervalo efetivo. *Fontes: FAQ MTE nº 55; art. 82.*

**3. Jornada noturna que passa da meia-noite**
> "Turno das 19h às 2h com intervalo às 23h30. Como fica no AEJ?"

As marcações seguem a sequência da jornada (E1, S1, E2, S2), mesmo em dias diferentes, desde que sejam uma única jornada diária. *Fonte: FAQ MTE nº 58.*

**4. Intervalo pré-assinalado**
> "Usamos pré-assinalação do almoço. Basta informar no cabeçalho do espelho?"

Não. As marcações de saída e retorno do intervalo devem constar do espelho de ponto e do AEJ em cada jornada. *Fontes: FAQ MTE nº 54; CLT, art. 74, § 2º.*

### Configuração do sistema

**5. Bloquear marcação fora do horário ou exigir aprovação de hora extra**
> "Dá para configurar o ponto para só aceitar marcação no horário do turno?"

Não. O sistema não pode restringir o horário de marcação, marcar automaticamente pelo horário contratual nem exigir autorização prévia para hora extra. *Fontes: art. 74, incisos I a III; Decreto 10.854, art. 31.*

**6. Ponto por exceção**
> "Podemos registrar só as horas extras e faltas, em vez de todas as marcações?"

Sim, o registro por exceção é permitido no REP-P, desde que haja acordo individual escrito, convenção ou acordo coletivo. *Fontes: CLT, art. 74, § 4º; FAQ MTE nº 24 e 25.*

**7. Pausas da NR-17**
> "As pausas de digitação do atendimento precisam ser batidas no ponto?"

Não. Elas não são intervalo de repouso: devem ser controladas por outro meio. *Fonte: FAQ MTE nº 48.*

### Direitos do empregado

**8. Comprovante de marcação**
> "O funcionário reclamou que não recebe comprovante na hora. Estamos errados?"

Não é obrigatório emitir no momento, desde que o comprovante fique acessível eletronicamente após cada marcação, sem pedido prévio, e que o empregado consiga extrair os das últimas 48 horas. *Fontes: arts. 79 e 80; FAQ MTE nº 40.*

**9. Acesso ao espelho de ponto**
> "Com que frequência o funcionário precisa ver o espelho de ponto, e o que deve constar nele?"

No mínimo mensalmente, em meio eletrônico ou impresso. O espelho deve trazer as identificações, o horário contratual, as marcações originais e as tratadas, e a duração das jornadas. *Fonte: art. 84.*

### Fiscalização e documentos

**10. Auditor-fiscal pediu os arquivos**
> "A fiscalização chegou. O que preciso entregar e em quanto tempo?"

O AFD do REP-P deve ser gerado e entregue prontamente. O AEJ e o espelho de ponto devem ser entregues no prazo mínimo de dois dias, a critério do auditor. Também é preciso ter o Atestado Técnico e Termo de Responsabilidade em PDF. *Fontes: art. 81, § 2º; art. 85; art. 89, §§ 3º e 4º.*

**11. Atestado técnico em empresa com filiais**
> "Precisamos de um atestado técnico para cada filial?"

Não. O atestado emitido para o CNPJ da matriz vale para todos os estabelecimentos. Em grupo econômico, é preciso um por CNPJ matriz. Sem o atestado, a empresa não pode usar o sistema. *Fontes: FAQ MTE nº 43; art. 89, § 4º.*

### O que o assistente não faz

- **Cálculos de folha, banco de horas ou adicional noturno:** a base não traz regras de cálculo.
- **Temas fora do controle de jornada:** férias, rescisão, CTPS etc. Ele responde que não encontrou na base.
- **Dúvidas sobre REP-C (relógio físico) ou REP-A:** ele lembra que o sistema é REP-P.
- **Substituir o jurídico:** em caso de autuação ou processo, ele recomenda validar com o jurídico.

## Base de conhecimento (`dados/rep-p/`)

| Arquivo | Conteúdo | Fonte |
|---|---|---|
| `00-instrucoes.md` | Papel e regras do assistente (edite aqui o comportamento) | — |
| `01-portaria-secao-iv.md` | Portaria 671, Cap. V, Seção IV: texto literal, sem as partes só de REP-C, REP-A, registro manual/mecânico e importador | [Portaria compilada em 21/07/2026](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/legislacao/portarias-1/portarias-vigentes-3/WORDPortarian671de8denovembrode2021compilada21.07.2026.pdf) |
| `02-faq-mte-rh.md` | 25 dos 59 itens do FAQ oficial (os úteis ao RH com REP-P), em texto literal | [Perguntas e Respostas – MTE](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/fiscalizacao-do-trabalho/Perguntas%20e%20Respostas%20REP) |
| `03-decreto-clt.md` | Decreto 10.854/2021 arts. 31–32 e CLT art. 74, em **resumo** (com trechos literais entre aspas) | [Decreto](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/decreto/d10854.htm) · [CLT](https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm) |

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

Lacunas (o que acrescentar aos .md de dados/rep-p/):
    4x  2026-12-10  Como calcular o adicional noturno no espelho?
    2x  2026-12-09  O banco de horas precisa de acordo escrito?
```

Use a lista para decidir o que acrescentar aos `.md` (por exemplo, um item do FAQ ou um artigo da CLT). Para detectar essas perguntas, o modelo começa a resposta com o marcador `[SEM_BASE]` (regra 4 de `00-instrucoes.md`), que o código remove antes de devolvê-la.

> **LGPD:** as perguntas do RH podem conter nomes de funcionários. Por isso só as perguntas sem resposta são gravadas e o id da sessão não é guardado. Mesmo assim, a pasta `logs/` não deve ser versionada nem compartilhada (já está no `.gitignore`). Apague-a depois de atualizar a base.

`npm run teste` não grava no log (`MODO_TESTE`), para as perguntas de teste não aparecerem no relatório.

## Estrutura

```
server.js          rotas HTTP: GET / e POST /api/pergunta
src/llm.js         chamarLLM(): fetch para a API + log de tokens
src/resposta.js    responder(): base em dados/rep-p/ + memória por sessão
src/registro.js    log das perguntas sem resposta (logs/perguntas.jsonl)
scripts/lacunas.js relatório do que falta na base (npm run lacunas)
dados/rep-p/       base de conhecimento (.md)
public/index.html  interface do chat
testes.js          testes sem LLM + perguntas com a fonte esperada
```

> Este assistente não substitui orientação jurídica.
