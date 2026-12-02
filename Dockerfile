# Assistente de RH em container (sem dependências: só o Node).
# A configuração (.env) entra pelo compose em tempo de execução, nunca na imagem.
FROM node:22-alpine

WORKDIR /app
COPY package.json server.js testes.js ./
COPY src ./src
COPY public ./public
COPY dados ./dados
COPY scripts ./scripts

# logs/ vira volume: a pasta nasce com dono `node` para o volume herdar a permissão.
RUN mkdir logs && chown node:node logs
USER node

EXPOSE 3000
CMD ["node", "server.js"]
