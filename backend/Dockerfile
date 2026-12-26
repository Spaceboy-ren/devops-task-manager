FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY src ./src
COPY scripts ./scripts
COPY migrations ./migrations
COPY public ./public

EXPOSE 3000

CMD ["sh", "-c", "npm run migrate && npm start"]
