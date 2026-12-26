<div align="center">

<img src="frontend/public/favicon.svg" alt="DJ Logo" width="96" height="96" />

# DomJek Portfolio

**Persönliches Portfolio & Tech-Blog von Dominik Jeksties – serverless auf der Cloudflare Edge.**

[**dominikjeksties.de**](https://dominikjeksties.de) · [Blog](https://dominikjeksties.de/blog) · [LinkedIn](https://www.linkedin.com/in/dominik-jeksties-0162a7216/)

[![CI](https://github.com/domejek/DomJek-Portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/domejek/DomJek-Portfolio/actions/workflows/ci.yml)
[![Deploy](https://github.com/domejek/DomJek-Portfolio/actions/workflows/cloudflare-deploy.yml/badge.svg)](https://github.com/domejek/DomJek-Portfolio/actions/workflows/cloudflare-deploy.yml)
<br/>
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Hono](https://img.shields.io/badge/Hono-4-E36002?logo=hono&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)

</div>

---

## Inhalt

- [Highlights](#highlights)
- [Architektur](#architektur)
- [Tech-Stack](#tech-stack)
- [Schnellstart](#schnellstart)
- [Projektstruktur](#projektstruktur)
- [Build & Prerendering](#build--prerendering)
- [Deployment](#deployment)
- [Terminbuchung](#terminbuchung)
- [API](#api)
- [KI- und Agenten-Einstiegspunkte](#ki--und-agenten-einstiegspunkte)
- [CI/CD](#cicd)
- [Autor](#autor)

---

## Highlights

- ⚛️ **React-SPA** mit Vite, TypeScript und Tailwind CSS v4 – Projekte, Messwerte, Erfahrung, Tech-Stack, Über mich, Werdegang, Blog und Kontakt
- 🌗 **Hell und Dunkel** – startet hell, umschaltbar, ohne Aufblitzen beim Laden (`public/theme.js`)
- 📈 **Vom Messwert zum Dashboard** – simulierter Tag eines Batterie-Containers, bedienbar per Maus, Touch und Tastatur
- ✍️ **Blog mit MDX** – Artikel als `.mdx` mit eigenen Komponenten (`mdxComponents`)
- ⚡ **Serverless auf Cloudflare Workers** – ein Worker liefert API *und* statische Assets von der Edge
- 🔎 **SEO-first** – jede öffentliche Route wird mit Puppeteer vorgerendert, dazu Sitemap, `robots.txt`, Meta-Tags, Open-Graph-Karte und JSON-LD (Structured Data)
- 🚦 **Echte 404-Antworten** – unbekannte Routen bekommen Status 404 statt eines stillen SPA-Fallbacks
- 🛡️ **Security-Header** für Assets (`_headers`) und API-Antworten (HSTS, `nosniff`, Referrer- und Permissions-Policy)
- 🖼️ **Responsive Bilder** – Porträt als WebP in mehreren Breiten
- 🤖 **`llms.txt`** für KI-Crawler und Agenten
- 🔁 **CI/CD mit GitHub Actions** – Lint, Typecheck, Unittests, Build, API-Tests und automatischer Deploy bei Push auf `main`

---

## Architektur

```mermaid
flowchart LR
    U([Browser]) -->|HTTPS| W

    subgraph CF["☁️ Cloudflare Edge"]
        W["Worker<br/><code>backend/server.js</code><br/>Hono"]
        A[("Static Assets<br/><code>frontend/dist</code>")]
        W -->|"/api/*, /health"| D[("JSON-Daten<br/>projects · tech-stack")]
        W -->|"App-Routen → 200<br/>unbekannt → 404"| A
    end

    U -.->|"/assets, /images,<br/>llms.txt, sitemap.xml …"| A
```

- **Statische Dateien** (JS/CSS, Bilder, `llms.txt`, Sitemap …) werden direkt aus den Workers Static Assets ausgeliefert.
- **Alle anderen Pfade** laufen zuerst durch den Worker (`run_worker_first`). Er beantwortet `/api/*` und `/health` und entscheidet anhand von `dist/routes.json`, ob ein Pfad eine bekannte App-Route (200) oder unbekannt (404 + `noindex`) ist.
- Lokal läuft derselbe Hono-Server über `@hono/node-server` (`backend/local.js`); der Vite-Dev-Server proxyt `/api` an `http://localhost:3000`.

---

## Tech-Stack

| Bereich | Technologien |
|---|---|
| **Frontend** | React 19, React Router 7, Vite 8, TypeScript 6, Tailwind CSS 4, Public Sans (Fontsource) |
| **Content** | MDX (`@mdx-js/rollup`) |
| **Backend** | Hono 4 (Cloudflare Worker + Node-Adapter für lokal) |
| **Hosting** | Cloudflare Workers + Static Assets, Wrangler |
| **Build & SEO** | Puppeteer-Prerendering, Sitemap-Generator, JSON-LD |
| **Qualität** | oxlint, `tsc -b`, Vitest (Frontend), `node --test` (Backend), API-Smoke-Tests (Bash + curl) |
| **Tooling** | [just](https://github.com/casey/just), GitHub Actions |

---

## Schnellstart

### Voraussetzungen

- [Node.js](https://nodejs.org/) **20+**
- [just](https://github.com/casey/just) (optional, aber empfohlen): `brew install just`

### Loslegen

```bash
git clone https://github.com/domejek/DomJek-Portfolio.git
cd DomJek-Portfolio
just setup   # installiert Backend- & Frontend-Dependencies
just dev     # Frontend + API mit Hot-Reload
```

➡️ Frontend: <http://localhost:5173> · API: <http://localhost:3000/api/projects>

### Alle `just`-Kommandos

| Kommando | Beschreibung | URL |
|---|---|---|
| `just setup` | Installiert Backend- & Frontend-Dependencies | — |
| `just dev` | Full-Stack (Vite + API), Hot-Reload | http://localhost:5173 |
| `just frontend` | Nur Vite-Dev-Server | http://localhost:5173 |
| `just api` | Nur Backend-API (`node --watch`) | http://localhost:3000 |
| `just build` | Produktions-Build inkl. Prerendering & Sitemap | — |
| `just test` | Lokaler CI-Lauf: startet API, testet alle Endpoints, stoppt sie | — |
| `just test-suite` | Testet das gerade laufende Dev-System | — |
| `just clean` | Beendet alle laufenden Dev-Prozesse | — |

<details>
<summary><b>Ohne just – direkt mit npm</b></summary>

| Verzeichnis | Command | Beschreibung | Port |
|---|---|---|---|
| `frontend/` | `npm run dev` | Vite-Dev-Server | 5173 |
| `frontend/` | `npm run build` | Build + Prerendering + Sitemap | — |
| `frontend/` | `npm run lint` | oxlint | — |
| `frontend/` | `npm test` | Unittests mit Vitest | — |
| `frontend/` | `npm run preview` | Build lokal ansehen | 4173 |
| `backend/` | `npm test` | Unittests mit `node --test` | — |
| `backend/` | `npm start` | Lokaler Node-Server | 3000 |
| `backend/` | `npm run dev` | Node-Server mit Watch-Modus | 3000 |
| `backend/` | `npm run dev:worker` | Worker lokal via `wrangler dev` (benötigt `frontend/dist`) | 8787 |
| `backend/` | `npm run deploy` | Deploy via Wrangler | — |

</details>

### Impressum-Daten (optional)

Die Postanschrift fürs Impressum ist bewusst nicht im Repo. Für einen vollständigen lokalen Build die Vorlage kopieren und ausfüllen:

```bash
cp frontend/src/data/legal.local.example.json frontend/src/data/legal.local.json
```

`legal.local.json` ist per `.gitignore` ausgeschlossen. Im Deploy-Workflow wird die Datei aus dem Secret `LEGAL_CONTACT_JSON` erzeugt.

---

## Projektstruktur

```
DomJek-Portfolio/
├── frontend/
│   ├── public/                 # _headers, theme.js, llms.txt, robots.txt, Favicons, OG-Bild, Lebenslauf
│   ├── scripts/
│   │   ├── prerender.mjs       # Puppeteer-Prerendering + Qualitätschecks pro Route
│   │   └── generate-sitemap.mjs# sitemap.xml + routes.json nach dist/
│   ├── src/
│   │   ├── components/         # layout, sections, blog, projekte, legal, ui
│   │   ├── pages/              # HomePage, Termin, Impressum, Datenschutz, NotFound
│   │   ├── content/blog/       # MDX-Artikel
│   │   ├── data/               # Inhalte: Erfahrung, Werdegang, Logos, Bilder, Legal …
│   │   ├── hooks/              # usePageMeta, useStructuredData, useProjects, useMobileNav
│   │   ├── lib/                # api.ts (API-Client mit Fallbacks), messwerte.ts, projects.ts, theme.ts, seo.ts …
│   │   └── types/
│   └── vite.config.ts          # Tailwind, MDX, Dev-Proxy /api → :3000
├── backend/
│   ├── server.js               # Hono-App (Worker-Entry)
│   ├── local.js                # Node-Adapter für lokale Entwicklung & CI
│   ├── wrangler.jsonc          # Worker- und Static-Assets-Konfiguration
│   └── data/                   # projects.json, tech-stack.json
├── scripts/
│   ├── test-api.sh             # Endpoint-Tests (BASE_URL konfigurierbar)
│   └── test-ci.sh              # Lokaler CI-Durchlauf
├── .github/workflows/          # CI & Cloudflare-Deploy
└── justfile
```

---

## Build & Prerendering

```bash
cd frontend && npm run build
```

Der Build läuft in vier Schritten:

1. **`tsc -b`** – TypeScript-Check
2. **`vite build`** – erzeugt `frontend/dist`
3. **`scripts/prerender.mjs`** – Puppeteer rendert jede öffentliche Route (Startseite, Blog, Blogartikel, Projektseiten, Terminseite, Impressum, Datenschutz) nach `dist/<route>/index.html` und prüft jede Seite mit und ohne JavaScript:
   - genau eine `<h1>`
   - kein doppelter Inhalt
   - keine Konsolenfehler
   - kein fest eingebauter Farbmodus und keine unsichtbar hängengebliebenen Animationen
4. **`scripts/generate-sitemap.mjs`** (`postbuild`) – schreibt `sitemap.xml` und `routes.json` nach `dist/`

> [!NOTE]
> Puppeteer nutzt den Chrome aus `~/.cache/puppeteer`. Alternativ lässt sich über `PUPPETEER_EXECUTABLE_PATH` ein lokales Chromium angeben.

---

## Deployment

Produktiv läuft die Seite als **Cloudflare Worker** mit Static Assets. `backend/wrangler.jsonc` bindet `frontend/dist` ein:

| Option | Wirkung |
|---|---|
| `run_worker_first` | Alle Pfade außer echten Assets laufen durch den Worker |
| `html_handling: "drop-trailing-slash"` | Prerenderte Seiten unter kanonischen URLs ohne Slash |
| `not_found_handling: "none"` | Der Worker entscheidet selbst über 404 (via `dist/routes.json`) |

### Manuell deployen

```bash
cd frontend && npm run build
cd ../backend && npx wrangler deploy
```

### Automatisch per GitHub Actions

1. Im [Cloudflare Dashboard](https://dash.cloudflare.com/profile/api-tokens) einen API-Token mit der Vorlage **„Edit Cloudflare Workers"** erstellen.
2. Im Repository unter **Settings → Secrets and variables → Actions** anlegen:

   | Secret | Pflicht | Inhalt |
   |---|---|---|
   | `CLOUDFLARE_API_TOKEN` | ✅ | API-Token aus Schritt 1 |
   | `LEGAL_CONTACT_JSON` | ➖ | Inhalt von `legal.local.json` (sonst Impressum ohne Postanschrift) |

3. Push auf `main` → automatischer Deploy. Alternativ manuell über **Actions → „Deploy to Cloudflare Workers" → Run workflow**.

---

## Terminbuchung

Unter `/termin` fragen Besucher ein Online-Gespräch an. Oberfläche und Validierung liegen in diesem Repo, Kalenderabgleich, E-Mails und Meeting-Link übernimmt [Cal.com](https://cal.com):

1. Besucher wählt Anlass, Dauer, Tag und Uhrzeit → `POST /api/booking` → Cal.com legt eine **unbestätigte Anfrage** an.
2. Beide Seiten bekommen eine E-Mail; die an mich enthält „Bestätigen“ und „Ablehnen“.
3. Nach der Bestätigung entsteht der Eintrag im Google Kalender, und beide erhalten die Einladung mit Google-Meet-Link.

### Einmalig einrichten

1. Kostenloses Konto auf [cal.com](https://cal.com) anlegen, Sprache und Zeitzone einstellen, Verfügbarkeiten pflegen.
2. [Google Kalender verbinden](https://app.cal.com/apps/google-calendar) (Voraussetzung für Google Meet).
3. Unter **Settings → Security** einen API-Key erzeugen, als `CALCOM_API_KEY=…` in `backend/.env` speichern (gitignored) und den Termintyp anlegen lassen:

   ```bash
   cd backend && npm run setup:calcom
   ```

4. Den ausgegebenen Benutzernamen als `CALCOM_USERNAME` in `backend/wrangler.jsonc` eintragen. Der API-Key wird danach nicht mehr gebraucht und kann aus der `.env` und in Cal.com gelöscht werden.

Solange `CALCOM_USERNAME` leer ist, antwortet die API mit `503` und `/termin` verweist auf die E-Mail-Adresse. Lokal (`just dev`) kommen die Werte aus `backend/.env`:

```bash
CALCOM_USERNAME=dein-name
CALCOM_EVENT_SLUG=terminanfrage
```

> [!NOTE]
> Eine andere Plattform (Zoom, Teams, Cal Video) oder eine direkte Buchung ohne Bestätigung lässt sich am Termintyp in Cal.com umstellen, ohne Code-Änderung. Bei einem Wechsel der Plattform die Datenschutzerklärung anpassen.

---

## API

| Endpoint | Methode | Beschreibung |
|---|---|---|
| `/health` | GET | Status der API |
| `/api/projects` | GET | Projektliste |
| `/api/tech-stack` | GET | Tech-Stack-Daten |
| `/api/booking/slots` | GET | Freie Zeiten (`start`, `end`, `timeZone`, `duration`) |
| `/api/booking` | POST | Terminanfrage anlegen |

Projekt- und Tech-Stack-Antworten werden 5 Minuten gecacht (`stale-while-revalidate` für 24 h) und bringen eigene Security-Header mit. Unbekannte `/api/*`-Pfade liefern `404` als JSON. Das Frontend hängt `?v=2` an beide Adressen. Diese Zahl in `src/lib/api.ts` erhöhen, wenn sich der Aufbau der Daten ändert, damit Browser keine alten Antworten weiterverwenden. Fällt die API aus oder antwortet sie ohne Liste, nutzt das Frontend lokale Fallback-Daten aus `src/lib/api.ts`.

<details>
<summary><b>Beispiel: <code>GET /api/projects</code></b></summary>

```json
{
  "success": true,
  "projects": [
    {
      "name": "DomJek-Portfolio",
      "slug": "domjek-portfolio",
      "description": "…",
      "technologies": ["React", "Hono", "Cloudflare Workers"],
      "github": "https://github.com/domejek/DomJek-Portfolio"
    }
  ],
  "count": 8
}
```

Optionale Felder: `slug` (nur dann gibt es eine Seite unter `/projekte/<slug>`), `title` (Anzeigename), `summary` (Kurztext), `image` (Bildschlüssel) und `homeRank` (Platz auf der Startseite). Änderungen in `backend/data` auch in `frontend/src/lib/api.ts` nachziehen, ein Unittest vergleicht beides.

</details>

---

## KI- und Agenten-Einstiegspunkte

**`/llms.txt`** liegt unter `frontend/public/llms.txt`, wird beim Build nach `dist/` kopiert und als `text/plain` ausgeliefert. Die Datei enthält eine Kurzbeschreibung der Website sowie Links zu Blog, Projekten und weiteren Seiten.

**Kein AI Catalog** unter `/.well-known/ai-catalog.json` – bewusst. Ein AI Catalog (Agentic Resource Discovery) beschreibt aufrufbare Ressourcen wie MCP-Server, A2A-Agenten, Skills oder OpenAPI-Tools. Dieses Portfolio bietet nur lesbare Inhalte und eine interne JSON-API für das eigene Frontend. Ein leerer oder nur mit Seitenlinks gefüllter Katalog wäre irreführend. Der Pfad liefert daher einen echten 404 statt SPA-HTML. Die Entscheidung ist zusätzlich in `llms.txt` dokumentiert.

---

## CI/CD

| Workflow | Trigger | Schritte |
|---|---|---|
| [`ci.yml`](.github/workflows/ci.yml) | Push / PR auf `main` | oxlint → Typecheck → Unittests → Build (inkl. Prerendering) → Unit- und API-Smoke-Tests |
| [`cloudflare-deploy.yml`](.github/workflows/cloudflare-deploy.yml) | Push auf `main`, manuell | Build → `wrangler deploy` |

`just test` bildet den CI-Job `test-backend` lokal nach: `/health`, `/api/projects` und `/api/tech-stack` müssen mit HTTP 200 und `"success": true` antworten.

---

## Autor

<table>
  <tr>
    <td>
      <b>Dominik Jeksties</b><br/>
      Full-Stack Developer · Cloud-Native Enthusiast<br/>
      📍 Hagen, Deutschland
    </td>
    <td>
      <a href="https://dominikjeksties.de"><img src="https://img.shields.io/badge/Website-dominikjeksties.de-0f172a?logo=googlechrome&logoColor=white" alt="Website"/></a><br/>
      <a href="https://github.com/domejek"><img src="https://img.shields.io/badge/GitHub-domejek-181717?logo=github" alt="GitHub"/></a><br/>
      <a href="https://www.linkedin.com/in/dominik-jeksties-0162a7216/"><img src="https://img.shields.io/badge/LinkedIn-Dominik_Jeksties-0A66C2?logo=linkedin" alt="LinkedIn"/></a>
    </td>
  </tr>
</table>

## Lizenz

MIT License

<div align="center">
<br/>
<sub>Gebaut mit ☕, React und der Cloudflare Edge.</sub>
</div>
