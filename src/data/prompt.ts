export const promptPage = {
  path: "/prompt/",
  title: "Build Your Own Portfolio Prompt — Johni Douglas Marangon",
  description:
    "Copy-paste AI prompt to recreate the johni.dev developer portfolio in Astro with your own experience, projects, skills, and LinkedIn PDF export.",
  heading: "Build your own version of this portfolio",
  intro:
    "Copy this prompt into your AI coding agent (Antigravity, Claude Code, Cursor, Codex, or ChatGPT) to recreate this Astro portfolio with your own background, projects, and links.",
  linkedinTip: {
    badge: "Recommended",
    title: "Upload your LinkedIn profile PDF export with this prompt",
    body: "Exporting your LinkedIn profile as a PDF gives the AI accurate roles, dates, skills, career highlights, and achievements—so it builds a sharp, personalized portfolio instead of generic placeholder copy.",
    steps: [
      "Open your LinkedIn profile, click Resources (or More), and select Save to PDF.",
      "Copy the prompt below and paste it into your AI coding assistant or chat.",
      "Attach your LinkedIn PDF (plus your portrait photo and any links not on LinkedIn) and run it.",
    ],
  },
  copyLabel: "Copy prompt",
  copiedLabel: "Copied!",
  promptText: `Build a fast, minimalist, static personal developer portfolio website inspired by johni.dev using Astro (output: "static") and TypeScript.

## 1. Use My Real Background (LinkedIn PDF + Inputs)
- First, extract my real name, headline, location, summary, work experience (companies, roles, dates, key achievements, tech stacks), education, and skills from the LinkedIn profile PDF I attached.
- If I did not attach a LinkedIn PDF, ask me for it (or ask for my resume/bio) before writing placeholder career details.
- Strict accuracy rule: Never invent employers, dates, metrics, testimonials, or projects. Only use verified facts from my PDF and the details below.

## 2. My Extra Details (Fill in or edit before running)
- Full name: [YOUR FULL NAME]
- Preferred short name: [YOUR FIRST NAME]
- Domain / Website URL: [https://yourdomain.dev]
- Email: [you@example.com]
- Location: [City, Country]
- Portrait photo path: [public/photo.jpg — optional, tell me where to drop it]
- Social links:
  - LinkedIn: [https://www.linkedin.com/in/your-handle/]
  - GitHub: [https://github.com/your-handle]
  - Blog / Medium / Substack: [optional URL]
  - YouTube / X / Other: [optional URL]
- Featured projects (2–4 items with name, 1-sentence description, live/repo URLs):
  - [Project 1 — description — URL]
  - [Project 2 — description — URL]
- Topics I am currently studying / exploring (2–3 items with short description and real evidence links like repos, articles, or notes):
  - [Topic 1 — description — link]
  - [Topic 2 — description — link]
- Accent color preference (optional): [Default: #d13226 warm red on #ffffff light surface with JetBrains Mono]

## 3. Architecture & Data Separation
Keep all personal content in clean, typed data modules under src/data/ so the site is easy to maintain:
- src/data/site.ts (identity, hero copy, contact email, chat drawer copy & suggested questions, footer)
- src/data/connect.ts (social & writing profile cards)
- src/data/projects.ts (featured projects)
- src/data/studying.ts (active learning topics with expandable evidence links)
- src/data/experience.ts (chronological timeline of roles, dates, impact bullets, and stack)

## 4. Sections & UX to Build
1. **Top-right floating action bar**:
   - Circular GitHub repo link button matching the height of the primary CTA.
   - Pill-shaped "Chat With Me" button with keyboard shortcut badge (⌘J / Ctrl+J) that opens a slide-over assistant drawer.
2. **Hero section**:
   - Portrait photo optimized via Astro <Image /> (WebP, explicit width/height, fetchpriority="high"), years of experience, and location.
   - Greeting + H1 with full name and subtle blinking accent cursor (aria-hidden).
   - Concise positioning paragraph + 3 high-signal career highlights.
   - Primary email CTA button + secondary "Ask [Name]" button opening the chat drawer + visible "Site last updated" date.
3. **Connect & Explore**: 2-column grid of clean profile cards with consistent SVG icons and external-link indicators.
4. **Featured Projects**: 2-column grid of project cards with framed 40x40 icons, title, description, and hover transitions.
5. **How I'm Studying**: Cards with expandable native <details> "Evidences" accordions linking to real repos, posts, or gists.
6. **My Experience**: Clean vertical timeline using <article> and <h3> headings, tabular-nums date ranges, 74ch max bullet measure, and tech stack per role.
7. **Slide-over Chat Drawer (RAG-ready)**:
   - Accessible dialog (Escape to close, ⌘J/Ctrl+J toggle, expand/collapse width, clear conversation, disabled in-flight send state).
   - 4–6 tailored suggested question chips grounded in my experience.
   - Wired to a serverless POST endpoint (e.g. Netlify Function or API route) with a clean fallback message so I can plug in a real RAG/LLM backend later.
8. **Custom 404 page** (noindex, clean link back to /).

## 5. Design, Accessibility & SEO / AI SEO Quality Bar
- **Typography & contrast**: Self-hosted JetBrains Mono (latin subset), clear hierarchy, WCAG AA contrast (>= 4.5:1 for all text, muted labels, dates, and accent links), visible :focus-visible rings, themed ::selection, and full prefers-reduced-motion support.
- **Responsive**: Clean layout on desktop (1440px) and mobile (390px) with no horizontal overflow and comfortable touch targets.
- **Technical & AI SEO**:
  - Static HTML with <main>, single <h1>, and logical h1 -> h2 -> h3 outline.
  - Canonical URL, Open Graph + Twitter Card tags, and working favicon/apple-touch-icon links.
  - JSON-LD @graph with WebSite, ProfilePage, and Person (including sameAs links, jobTitle, address, worksFor, knowsAbout) derived from src/data/.
  - public/robots.txt with wildcard allow + Sitemap pointer.
  - Build-time /sitemap.xml and /llms.txt generated directly from src/data/ (with /llms.txt linked in <head> and footer).
  - Immutable Cache-Control headers for hashed /_astro/* assets.

## 6. Verification Before Finishing
- Run the production build and fix any TypeScript, Astro, or CSS errors.
- Check that every fact, date, and link matches my LinkedIn PDF and inputs without inventing claims.
- Verify responsive layout on desktop and mobile and confirm /robots.txt, /sitemap.xml, /llms.txt, and JSON-LD render cleanly.`,
} as const;
