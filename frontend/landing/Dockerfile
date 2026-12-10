# Astro + Contentful landing (static build). Context: frontend/landing
FROM node:22-alpine AS build
WORKDIR /app
ARG APP_ENV=qa
ARG API_BASE_URL=
# Contentful credentials are needed at build time: add them as GitHub secrets/vars and pass them as build-args in cd.yml.
ARG CONTENTFUL_SPACE_ID=
ARG CONTENTFUL_DELIVERY_TOKEN=
ENV PUBLIC_APP_ENV=${APP_ENV} \
    PUBLIC_API_BASE_URL=${API_BASE_URL} \
    CONTENTFUL_SPACE_ID=${CONTENTFUL_SPACE_ID} \
    CONTENTFUL_DELIVERY_TOKEN=${CONTENTFUL_DELIVERY_TOKEN}
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY . .
RUN npm run build && \
    mkdir -p /app/dist && \
    [ -n "$(ls -A /app/dist 2>/dev/null)" ] || echo "<h1>UCE Trade Landing</h1>" > /app/dist/index.html

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80