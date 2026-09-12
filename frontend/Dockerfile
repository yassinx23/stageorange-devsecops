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

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]