# johni.dev

Portfolio site built with [Astro](https://astro.build), ready to deploy on [Netlify](https://www.netlify.com).

Live site: [johni.dev](https://johni.dev/)

[![johni.dev portfolio tour](./docs/portfolio-demo.gif)](./docs/portfolio-demo.mp4)

<sub>Scroll tour of the live site. [Watch the full-quality MP4](./docs/portfolio-demo.mp4).</sub>

Source design: [`portfolio-template.html`](./portfolio-template.html).

## Requirements

- Node.js **24+** (see `.nvmrc`)

## Setup

```bash
npm install
```

## Commands

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start Astro dev server (static pages; chat function will 404) |
| `npm run dev:netlify` | Start Netlify Dev (Astro + `/.netlify/functions/chat`) |
| `npm run build` | Build the production site into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run astro -- <args>` | Run the Astro CLI (e.g. `npm run astro -- check`) |

### Local development

Astro only:

```bash
npm run dev
```

Full stack with Netlify Functions (recommended to test chat):

```bash
# requires Netlify CLI: npm i -g netlify-cli
npm run dev:netlify
```

Background Astro server (useful for agents / long-running sessions):

```bash
astro dev --background
astro dev status
astro dev logs
astro dev stop
```

### Build & preview

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  components/sections/   # page sections
  components/ui/         # reusable cards / items
  data/                  # typed content (edit placeholders here)
  layouts/               # BaseLayout
  pages/                 # routes
  scripts/               # client-side chat logic
  styles/                # tokens + global CSS
netlify/functions/       # serverless chat endpoint
```

## Chat API

`POST /.netlify/functions/chat`

```json
{ "question": "What projects has he built?" }
```

```json
{ "answer": "(demo) ...", "question": "..." }
```

The function returns a demo reply today. Replace the handler in `netlify/functions/chat.ts` with your RAG/LLM backend when ready.

## Deploy on Netlify

1. Push this repo to [github.com/johnidm/johni.dev](https://github.com/johnidm/johni.dev).
2. In Netlify: **Add new site → Import an existing project**.
3. Build settings are already in `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`
   - Node version: `24`

## Customize content

Edit the modules under `src/data/` — site copy, projects, articles, experience, and resources — without touching component markup.

## AI Agent Skills

- [https://marketing-skills.com/](https://marketing-skills.com/)
- [https://impeccable.style/](https://impeccable.style/)
