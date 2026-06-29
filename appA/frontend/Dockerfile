# ============================================================
# Dockerfile - Frontend React appA (multi-stage)
# Stage 1 : build Vite
# Stage 2 : serve avec Nginx
# ============================================================

# --- Stage 1 : Build ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .
RUN npm run build

# --- Stage 2 : Serve ---
FROM nginx:alpine

# Supprime la config Nginx par défaut
RUN rm /etc/nginx/conf.d/default.conf

# Config Nginx pour SPA React (toutes les routes -> index.html)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copie les fichiers buildés depuis le stage 1
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
