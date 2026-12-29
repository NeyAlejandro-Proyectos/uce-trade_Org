# Astro + Contentful landing (static build). Context: frontend/landing
FROM node:22-alpine AS build
WORKDIR /app
ARG APP_ENV=qa
ARG API_BASE_URL=
ARG SITE_URL=
# Contentful credentials are needed at build time: stored as GitHub environment secrets and passed as build-args (UT-168).
ARG CONTENTFUL_SPACE_ID=
ARG CONTENTFUL_DELIVERY_TOKEN=
ENV PUBLIC_APP_ENV=${APP_ENV} \
    PUBLIC_API_BASE_URL=${API_BASE_URL} \
    SITE_URL=${SITE_URL} \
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