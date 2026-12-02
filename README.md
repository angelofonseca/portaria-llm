# Assistente de RH do OnTime

Chatbot projetado para o [OnTime](https://github.com/giangarima/GestaoPontoDigital) (Sistema de Ponto Digital). Auxilia o usuário com passo a passo das ferramentas do sistema. Quando a pergunta é sobre lei, cita a Portaria 671 ou o FAQ do MTE. Cada pergunta passa por três etapas:

1. Busca (`src/busca.js`): escolhe só as seções da base `dados/ontime-rh/` ligadas à pergunta (~1 a 2,5 mil tokens).
2. Resposta (`src/resposta.js`): a LLM responde usando só esses trechos, com histórico por sessão. Se não souber, salva a pergunta `logs/perguntas.jsonl` para possível avaliação e melhoria futura.
3. Chamada (`src/llm.js`): fetch para a API.

## Rodar

Requer Node 20.6 ou superior (usa `--env-file`). Nenhum `npm install` é necessário.

```bash
cp .env.example .env      # no Windows: copy .env.example .env
# edite .env e coloque a OPENROUTER_API_KEY
npm start                 # abre em http://localhost:3000
npm run teste             # testes (os com LLM gastam cota)
npm run lacunas           # perguntas que a base não soube responder
```

## Widget

Veja funcionando em `http://localhost:3000/demo`. No sistema:

```html
<script src="http://localhost:3000/widget.js"></script>
<script>
  AssistenteRH.iniciar({
    endpoint: "/api/admin/assistente", // rota do sistema que confere o login e repassa a pergunta
    headers: () => ({ Authorization: `Bearer ${localStorage.getItem("auth_token")}` }),
  });
</script>
```

Use sempre um proxy do sistema: chamar `/api/pergunta` direto do navegador deixa qualquer um gastar a sua cota. As cores seguem as variáveis CSS `--assistente-*` (veja o início de `public/widget.js`).

## Trocar para o Ollama (sem internet, sem chave)

No `.env`:

```
LLM_MODELO=llama3.2
LLM_URL=http://localhost:11434/v1/chat/completions
```

## Estrutura

```
server.js          rotas HTTP: GET /, /demo, /widget.js e POST /api/pergunta
src/busca.js       buscar(): escolhe as seções da base para cada pergunta
src/resposta.js    responder(): trechos da base + memória por sessão
src/llm.js         chamarLLM(): fetch para a API + log de tokens
src/registro.js    log das perguntas sem resposta (LGPD: não versionar logs/)
dados/ontime-rh/   base de conhecimento (.md): uso do OnTime + lei resumida
public/            index.html (chat), widget.js (embutível), demo.html
scripts/lacunas.js relatório do que falta na base
testes.js          testes sem LLM + perguntas com a fonte esperada
```