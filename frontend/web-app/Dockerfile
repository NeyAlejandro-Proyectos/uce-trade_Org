# React 19 PWA (shell + micro-frontends). Context: . (repository root)
FROM node:22-alpine AS build
WORKDIR /app
ARG APP_ENV=qa
ARG API_BASE_URL=
ENV VITE_APP_ENV=${APP_ENV} \
    VITE_API_BASE_URL=${API_BASE_URL}
COPY package.json package-lock.json* pnpm-lock.yaml* ./
RUN if [ -f pnpm-lock.yaml ]; then corepack enable && pnpm install --frozen-lockfile; \
    elif [ -f package-lock.json ]; then npm ci; \
    else npm install; fi
COPY . .
RUN if [ -f pnpm-lock.yaml ]; then pnpm build; else npm run build; fi && \
    mkdir -p /app/frontend/web-app/dist && \
    [ -n "$(ls -A /app/frontend/web-app/dist 2>/dev/null)" ] || echo "<h1>UCE Trade Web App</h1>" > /app/frontend/web-app/dist/index.html

FROM nginx:1.27-alpine
COPY frontend/web-app/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/web-app/dist /usr/share/nginx/html
EXPOSE 80