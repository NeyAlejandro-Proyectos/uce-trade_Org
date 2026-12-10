# API Gateway / load balancer as nginx. Context: backend/api-gateway
FROM nginx:1.27-alpine
ARG APP_ENV=qa
ARG API_BASE_URL=
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
EXPOSE 8080
