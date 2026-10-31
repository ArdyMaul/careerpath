# ==============================================================================
# Hardened Dockerfile: Core Service (Node.js)
# ==============================================================================
FROM node:20-slim AS runner

WORKDIR /app

ENV NODE_ENV=production

# Node image comes with built-in unprivileged user 'node' (UID 1000)
COPY package*.json ./
RUN npm install --omit=dev && chown -R node:node /app

COPY --chown=node:node . .

USER node

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:4000/', (res) => { process.exit(res.statusCode === 200 ? 0 : 1); });"

CMD ["npm", "start"]
