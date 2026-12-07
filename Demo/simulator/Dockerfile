# syntax=docker/dockerfile:1
FROM node:22-alpine
WORKDIR /app
# .npmrc pointe vers le miroir npm, comme pour le Front-end.
COPY package.json package-lock.json .npmrc ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev
COPY *.mjs ./
USER node
CMD ["node", "simulator.mjs"]
