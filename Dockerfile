FROM node:20-alpine AS frontend-build

# Puppeteer benötigt für das Prerendern einen Browser; Chrome für Testing läuft
# nicht auf Alpine, daher wird die passende Chromium-Paketversion verwendet.
RUN apk add --no-cache chromium nss freetype harfbuzz ttf-freefont
ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

WORKDIR /build/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
# Für Sitemap und Prerender: Projekt-Slugs/Daten liegen im Backend.
COPY backend/data/ /build/backend/data/
RUN npm run build

FROM node:20-alpine

RUN apk add --no-cache nginx

WORKDIR /app

COPY backend/package*.json ./backend/
WORKDIR /app/backend
RUN npm ci --omit=dev

WORKDIR /app
COPY backend/server.js backend/booking.js backend/local.js ./backend/
COPY backend/data/ ./backend/data/
COPY --from=frontend-build /build/frontend/dist/ ./frontend/dist/
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY start.sh ./
RUN chmod +x start.sh

EXPOSE 80 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1

CMD ["./start.sh"]
