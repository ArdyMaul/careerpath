FROM node:20-slim
WORKDIR /app

# Install OpenSSL for Prisma
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install

# Copy all files including prisma/schema.prisma
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build Next.js app and grant ownership to non-root 'node' user
RUN npm run build && chown -R node:node /app

USER node

EXPOSE 3000
CMD ["npm", "start"]
