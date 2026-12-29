# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** Engineering recruiters and hiring managers evaluating Johni Douglas Marangon's background, technical depth, and fit for senior/staff engineering roles so they can reach out by email or schedule an interview.

## Product Purpose

Provide an accurate, fast, scannable personal portfolio for Johni Douglas Marangon (`johni.dev`) that lets recruiters and hiring managers verify 18+ years of backend, full-stack, and AI/LLM engineering experience, explore concrete projects and active learning, ask questions through an interactive chat assistant, and initiate direct contact via email or LinkedIn.

## Positioning

Combines an interactive AI chat assistant grounded in Johni's real work (powered by OpenAI's Responses API and Vector Store via `file_search`) with verifiable proof of 18+ years of hands-on backend architecture, full-stack delivery, and AI/LLM engineering across legal, government, proptech, agriculture, retail, and enterprise domains.

## Operating Context

- Evaluated primarily by recruiters and hiring managers during candidate screening, profile reviews, and interview prep alongside LinkedIn, GitHub, Medium, and YouTube profiles.
- Also accessed by search engines and AI assistants (Google, ChatGPT, Perplexity, Claude, Copilot), supported by static HTML, structured data (`WebSite`, `ProfilePage`, `Person`), `/sitemap.xml`, `/robots.txt`, and `/llms.txt`.
- Built as a static Astro site hosted on Netlify with Netlify Functions (`netlify/functions/chat.ts`) for the chat endpoint.

## Capabilities and Constraints

- **Confirmed features:** Hero summary with direct email CTA and chat launcher, Connect & Explore profile links, Featured Projects cards, How I'm Studying evidence cards, chronological Experience timeline (2008–present), slide-over RAG chat drawer (`⌘J` / `Ctrl+J`) backed by OpenAI's Responses API and Vector Store (`netlify/functions/chat.ts`) with inline citations and source references, and static discovery endpoints (`/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/404`).
- **Runtime configuration:** The chat assistant requires `OPENAI_API_KEY` and `OPENAI_VECTOR_STORE_ID` configured in the Netlify environment (optional `OPENAI_MODEL` override defaults to `gpt-4.1-mini`).
- **Chat logging:** Questions, answers, and performance data are saved to Netlify Database (`chat_logs`) and deleted after 90 days by a weekly job. No IP address, location, or browser details are stored; the chat drawer tells visitors that chats are saved.
- **Strict factual constraint:** All career roles, date ranges, employers, projects, tech stacks, and external links must remain strictly factual. Never invent testimonials, metrics, awards, or unverified claims.
- **AI SEO constraint:** Changes to pages, content, layout, or metadata must keep visible HTML, JSON-LD, and `/llms.txt` factually consistent (`AGENTS.md`).

## Brand Commitments

- **Name:** Johni Douglas Marangon (conversational/assistant name: Johni; domain: `johni.dev`).
- **Location:** Florianópolis, Santa Catarina, Brazil.
- **Voice:** Direct, clear, grounded senior-engineer tone in English without hype or filler.
- **Assets:** Real portrait photo (`src/assets/johni.jpg` / `public/johni.jpg`) and social preview card (`public/og-image.png`).

## Evidence on Hand

- Structured portfolio data in `src/data/site.ts`, `src/data/experience.ts` (10 roles spanning 2008–present), `src/data/projects.ts` (`antenna.show`, `johnidm/skills`), `src/data/studying.ts` (Medium article on AI agents, HR/interview GitHub Gist), and `src/data/connect.ts` (LinkedIn, GitHub, YouTube, Medium).
- Portrait image at `src/assets/johni.jpg` and `public/johni.jpg`.
- **Absences not to fabricate:** No client testimonials, no unverified performance metrics or percentages, and no hosted blog articles on `johni.dev` yet.

## Product Principles

1. **Truth over polish:** Every claim, date, project, and link reflects verifiable real-world work; never invent proof.
2. **Fast recruiter comprehension:** A hiring manager should grasp Johni's seniority, core stack, and contact path within seconds.
3. **Show, don't just claim:** Pair career summaries with real projects, active study evidence, and an interactive AI assistant grounded in actual work.
4. **Accessible to humans and agents alike:** Serve fast, clean static HTML that works seamlessly for visitors, assistive technologies, search engines, and AI search crawlers.
