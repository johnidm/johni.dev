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
| `npm test` | Run unit tests (`node --test`) |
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
netlify/
  database/migrations/   # Netlify Database schema
  functions/             # serverless chat endpoint
  lib/                   # OpenAI RAG and chat logging helpers
tests/                   # unit tests
```

## Chat API (OpenAI Responses API + Vector Store)

The chat assistant (`netlify/functions/chat.ts`) uses OpenAI's **Responses API** with the `file_search` tool targeting a configured **OpenAI Vector Store**.

### Environment variables

Copy `.env.example` to `.env` for local `netlify dev`, and set the same variables in **Netlify → Site configuration → Environment variables**:

| Variable | Required | Default | Description |
|---|---|---|---|
| `OPENAI_API_KEY` | Yes | — | OpenAI API key with access to Responses API and Vector Stores |
| `OPENAI_VECTOR_STORE_ID` | Yes | — | OpenAI Vector Store ID (`vs_...`) containing the indexed knowledge base |
| `OPENAI_MODEL` | No | `gpt-6-luna` | OpenAI model used by the Responses API |
| `OPENAI_REASONING_EFFORT` | No | `low` | Reasoning effort for reasoning models (`none`, `minimal`, `low`, `medium`, `high`) |
| `OPENAI_MAX_SEARCH_RESULTS` | No | `5` | Maximum `file_search` chunks retrieved per turn (clamped `1`–`10`) |
| `OPENAI_SEARCH_SCORE_THRESHOLD` | No | `0.35` | Minimum `file_search` relevance score threshold (clamped `0`–`1`) |

### Endpoint

`POST /.netlify/functions/chat`

Request:

```json
{
  "question": "What projects has he built?",
  "previousResponseId": "resp_...",
  "sessionId": "550e8400-e29b-41d4-a716-446655440000"
}
```

(`previousResponseId` is optional for multi-turn context; `sessionId` is an ephemeral non-PII tab identifier passed as OpenAI `safety_identifier`.)

Response:

```json
{
  "answer": "Johni has built antenna.show and johnidm/skills [1].",
  "sources": [
    {
      "id": 1,
      "fileId": "file-abc123",
      "filename": "projects.md",
      "label": "projects.md"
    }
  ],
  "responseId": "resp_...",
  "question": "What projects has he built?"
}
```

## Chat logs (Netlify Database)

Every question that reaches OpenAI is saved to the `chat_logs` table after the reply is sent: question, answer, cited sources, best search score, response time, tokens, and any error. If saving fails, the chat still works. No IP address, location, or browser details are stored.

Logs do not expire. To remove a chat, delete its row in the Netlify database editor.

Netlify Database needs a credit-based plan. Netlify creates the database and applies the migrations on deploy. Each deploy preview gets its own copy of production data, so delete old previews.

For local development, start Netlify Dev and apply the migrations:

```bash
npm run dev:netlify
netlify database migrations apply
```

### Analyse the data

Open **Data & Storage → Database** in Netlify, choose the production branch, and run SQL:

```sql
-- Questions the knowledge base may not cover
SELECT created_at, question, answer, top_score
FROM chat_logs
WHERE status = 'ok' AND source_count = 0
ORDER BY created_at DESC;

-- Slowest answers
SELECT created_at, duration_ms, model, question
FROM chat_logs
ORDER BY duration_ms DESC
LIMIT 20;

-- Daily volume and error rate
SELECT created_at::date AS day,
       count(*) AS questions,
       round(100.0 * count(*) FILTER (WHERE status = 'error') / count(*), 1) AS error_pct
FROM chat_logs
GROUP BY day
ORDER BY day DESC;

-- Token usage by model
SELECT model, count(*) AS answers,
       sum(input_tokens) AS input_tokens,
       sum(output_tokens) AS output_tokens
FROM chat_logs
WHERE status = 'ok'
GROUP BY model;
```

To follow a conversation, match a row's `previous_response_id` to an earlier row's `response_id`.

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
