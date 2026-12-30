# InfoHub *(Suggested rename: **DayPulse**)*

A clean, fast, accessible daily utility web app combining **live weather**, **real-time currency conversion**, and **daily inspirational quotes** in a single focused workspace.

## Suggested Names

The repository is currently named **InfoHub**, which works, though it can sound like a general wiki or intranet. A few sharper, more memorable alternatives tailored to what the app does:

- **DayPulse** *(top pick)* — captures live daily essentials: weather, rates, and a daily spark.
- **PocketBrief** — friendly, approachable, feels like a compact morning briefing.
- **DayDock** — clean utility framing for a single place holding your daily tools.
- **BriefKit** — crisp, developer-friendly daily toolkit name.
- **PulseDeck** — easy to expand if you add more daily widgets later.

> To rename the app UI after picking one, update `APP_NAME` in [client/src/config.js](client/src/config.js) and the `<title>` in [client/index.html](client/index.html).

---

## Features

- **Live Weather** ([Weather.jsx](client/src/components/Weather.jsx))
  - City search powered by [Open-Meteo](https://open-meteo.com/) (free, no API key required)
  - One-click **Use my location** via Geolocation + reverse geocoding
  - **°C / °F** toggle (persisted in `localStorage`)
  - Feels like, humidity, wind speed, pressure, sunrise/sunset, and **4-day forecast**
  - Popular city quick chips and animated temperature transitions that work for positive & negative values and honor `prefers-reduced-motion`
- **Currency Converter** ([Convert.jsx](client/src/components/Convert.jsx))
  - Live reference exchange rates via [Frankfurter v2](https://frankfurter.dev/) (free, no API key required)
  - Real-time conversion across 13 major currencies (`INR`, `USD`, `EUR`, `GBP`, `AED`, `JPY`, `AUD`, `CAD`, `CHF`, `SGD`, `CNY`, `NZD`, `SEK`)
  - Swap button, unit & inverse exchange rates, copy result, and clickable **quick-compare** grid
- **Daily Spark (Quotes)** ([Quotes.jsx](client/src/components/Quotes.jsx))
  - Editorial serif display (`Newsreader`)
  - Live quotes feed with automatic, transparently labeled fallback to a curated offline library
  - Category filters (`All`, `Focus`, `Wisdom`, `Resilience`, `Creativity`)
  - **Save / Bookmark** quotes in `localStorage`, copy to clipboard, and native Web Share support
- **Modern UX & Accessibility**
  - System-aware Light & Dark theme with a two-state manual toggle and zero flash of wrong theme
  - Keyboard-accessible roving-tabindex tabs (`ArrowLeft`, `ArrowRight`, `Home`, `End`)
  - Responsive layout from `320px` phones to desktop
  - Proper semantic landmarks, labels, live regions, high-contrast `:focus-visible` outlines, and `prefers-reduced-motion` support
- **Optional Express Backend** ([server/index.js](server/index.js))
  - Restores the `server/` API layer referenced by `.gitignore`
  - Proxies `/api/weather`, `/api/convert` (`GET` & `POST`), `/api/quote`, and `/api/health` with input validation and in-memory TTL caching

---

## Project Structure

```text
InfoHub/
├── client/                  # React 19 + Vite frontend
│   ├── index.html           # SEO metadata, fonts, color-scheme FOUC guard
│   ├── public/favicon.svg   # Brand icon
│   └── src/
│       ├── config.js        # Brand name, defaults, currencies, API routing
│       ├── data/quotes.js   # Curated offline quote library
│       ├── services/api.js  # Unified fetch layer (direct public APIs or Express server)
│       ├── utils/           # WMO weather code mapping & formatters
│       └── components/      # Weather, Convert, Quotes, Icons, Spinner, ThemeToggle
└── server/                  # Optional Express 5 API proxy
    ├── index.js
    ├── package.json
    └── .env.example
```

---

## Getting Started

### Option A: Frontend only (zero config, recommended for quick start & static hosting)

```bash
cd client
npm install
npm run dev
```

The app works immediately using free, CORS-enabled public APIs (Open-Meteo, Frankfurter, DummyJSON) — no API keys or backend required.

### Option B: With the optional Express backend

In terminal 1:

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

In terminal 2:

```bash
cd client
npm install
cp .env.example .env   # uncomment VITE_API_BASE_URL=http://localhost:5000
npm run dev
```

---

## Scripts

**Client (`client/`)**
- `npm run dev` — start Vite dev server
- `npm run build` — build production bundle into `client/dist/`
- `npm run lint` — run ESLint
- `npm run preview` — preview production build locally

**Server (`server/`)**
- `npm run dev` — start Express API with Node `--watch`
- `npm start` — start Express API in production mode
