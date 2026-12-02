# React 19 PWA (shell + micro-frontends). Context: . (repository root)
FROM node:22-alpine AS build
WORKDIR /app
ARG APP_ENV=qa
ARG API_BASE_URL=
ENV VITE_APP_ENV=${APP_ENV} \
    VITE_API_BASE_URL=${API_BASE_URL}
COPY . .
RUN npm ci && npm run build -w @uce-trade/shell

# Temporary: the shell is still a skeleton (its build script only echoes) and produces no dist.
# Remove this block when the real Vite build exists.
RUN mkdir -p frontend/web-app/shell/dist && \
    if [ ! -f frontend/web-app/shell/dist/index.html ]; then \
      echo "WARNING: shell has no real build yet, using placeholder page" && \
      echo "<!doctype html><html><head><meta charset=\"utf-8\"><title>UCE Trade (${APP_ENV})</title></head><body><h1>UCE Trade - ${APP_ENV}</h1><p>Placeholder: the shell build is not ready yet.</p></body></html>" \
        > frontend/web-app/shell/dist/index.html; \
    fi

FROM nginx:1.27-alpine
COPY frontend/web-app/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/web-app/shell/dist /usr/share/nginx/html
EXPOSE 80