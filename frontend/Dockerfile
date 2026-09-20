# Étape 1 : build Angular
FROM node:20 AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .

RUN npm run build

# Étape 2 : serveur web
FROM nginx:alpine

COPY --from=build /app/dist/orange-portal/browser /usr/share/nginx/html

# Configuration Nginx : SPA Angular + reverse proxy /api et /health vers le backend
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Echoue au build (et non au runtime) si la configuration Nginx est invalide
RUN nginx -t

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]