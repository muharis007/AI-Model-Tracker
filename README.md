# AI Model Tracker

A living intelligence dashboard that aggregates, processes, and beautifully visualizes the global AI model landscape. Track 50+ models across 15+ companies with real benchmark data, an interactive 3D globe, and automated data scrapers.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue?logo=typescript)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

- **3D Globe Hero** — Full-screen interactive globe showing 40+ real AI data centers worldwide with animated connection arcs
- **2D World Map** — Filterable infrastructure map with company-color-coded markers, status indicators (operational / under construction / planned), and hover tooltips
- **Dashboard** — Sortable model table, card view with 3D tilt effects, search, and multi-filter sidebar
- **Benchmark Charts** — Radar, bar, pie, and line charts powered by Recharts comparing model performance
- **Company Breakdown** — Visual breakdown of the AI landscape by company, license type, and release timeline
- **Auto-Discovery Scrapers** — 5 scrapers (HuggingFace, arXiv, GitHub Trending, Wikipedia, Papers With Code) that enrich seed data and discover new models automatically
- **Scroll Animations** — Fade, slide, stagger, counter, and tilt animations triggered on scroll via Framer Motion
- **Dark / Light Theme** — Full theme support with CSS custom properties
- **Responsive** — Mobile-first design with globe → 2D map fallback on small screens

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4 |
| Charts | Recharts 3 |
| Animation | Framer Motion 12 |
| 3D Globe | react-globe.gl + Three.js |
| 2D Map | react-simple-maps |
| Particles | @tsparticles |
| Data Fetching | SWR |
| Scraping | Cheerio |

## Getting Started

```bash
# Install dependencies
npm install --legacy-peer-deps

# Run development server
npm run dev

# Production build
npm run build && npm start
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

## Data Architecture

```
data/seed/       → Curated JSON datasets (models, companies, benchmarks, data centers)
data/cache/      → Runtime scraper cache (auto-generated, gitignored)
src/lib/scraper/ → 5 web scrapers + orchestrator with auto-discovery
src/lib/data/    → Data loaders + enrichment pipeline
```

### Refreshing Data

Send a POST request to trigger all scrapers:

```bash
curl -X POST http://localhost:3000/api/refresh \
  -H "Authorization: Bearer $REFRESH_TOKEN"
```

Set the `REFRESH_TOKEN` environment variable to protect the endpoint.

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/models` | GET | List models with filtering & sorting |
| `/api/benchmarks` | GET | Benchmark comparisons |
| `/api/stats` | GET | Aggregate statistics |
| `/api/timeline` | GET | Model release timeline |
| `/api/datacenters` | GET | Data centers + connection arcs |
| `/api/refresh` | POST | Trigger scraper refresh (auth required) |

## Project Structure

```
src/
├── app/                  # Pages & API routes
│   ├── page.tsx          # Main dashboard
│   ├── models/[slug]/    # Model detail pages (SSG)
│   └── api/              # 6 API endpoints
├── components/
│   ├── animated/         # ScrollReveal, TiltCard, GlowCard, AnimatedCounter, etc.
│   ├── dashboard/        # StatsBar, ModelTable, Charts, Timeline
│   ├── hero/             # 3D Globe, Particles, Stats overlay
│   ├── map/              # 2D World Map, Markers, Tooltips, Legend
│   ├── layout/           # Header, Footer, Sidebar
│   └── ui/               # Badge, SearchBar, Skeleton, ThemeToggle
├── hooks/                # useModels, useBenchmarks, useFilters, useTheme, useDataCenters
└── lib/
    ├── cache/            # File-based cache system
    ├── data/             # Seed data loaders + enrichment
    ├── scraper/          # 5 scrapers + orchestrator
    ├── types/            # TypeScript interfaces
    └── utils/            # Constants, formatters, scoring
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `REFRESH_TOKEN` | No | Bearer token to protect the `/api/refresh` endpoint |

## License

[MIT](LICENSE)
