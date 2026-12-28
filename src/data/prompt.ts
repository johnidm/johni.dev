export type PaletteMode = "Light" | "Dark";

export type PaletteTokens = {
  bg: string;
  card: string;
  cardSoft: string;
  border: string;
  text: string;
  muted: string;
  dim: string;
  accent: string;
  accentSoft: string;
  onAccent: string;
};

export type PaletteOption = {
  number: number;
  name: string;
  mode: PaletteMode;
  description: string;
  tokens: PaletteTokens;
};

export type FrameworkOption = {
  number: number;
  name: string;
  recommended?: boolean;
  description: string;
};

export type PromptStep = {
  id: string;
  stepNumber: number;
  title: string;
  hint: string;
  promptText: string;
  showPalettes?: boolean;
};

export const frameworkOptions: FrameworkOption[] = [
  {
    number: 1,
    name: "Astro",
    recommended: true,
    description:
      'Static output (`output: "static"`), zero client JS by default, and built-in image optimization.',
  },
  {
    number: 2,
    name: "Next.js",
    description:
      'Static export (`output: "export"`) with the App Router and TypeScript.',
  },
  {
    number: 3,
    name: "SvelteKit",
    description:
      "Static prerendering via `@sveltejs/adapter-static` and TypeScript.",
  },
  {
    number: 4,
    name: "Nuxt",
    description: "Static site generation (`nuxt generate`) and TypeScript.",
  },
  {
    number: 5,
    name: "Vite + React",
    description:
      "TypeScript build with static HTML metadata and build-time generated SEO files (`/sitemap.xml`, `/llms.txt`).",
  },
  {
    number: 6,
    name: "TanStack Start",
    description:
      "Static prerendering (`prerender: { enabled: true }`) with TanStack Router and TypeScript.",
  },
];

export const colorPalettes: PaletteOption[] = [
  {
    number: 1,
    name: "Cobalt Studio",
    mode: "Light",
    description:
      "Cool technical off-white surfaces paired with deep cobalt blue accents for a clean engineering feel.",
    tokens: {
      bg: "#ffffff",
      card: "#f8fafc",
      cardSoft: "#f1f5f9",
      border: "#e2e8f0",
      text: "#0f172a",
      muted: "#475569",
      dim: "#526074",
      accent: "#1d4ed8",
      accentSoft: "#eff6ff",
      onAccent: "#ffffff",
    },
  },
  {
    number: 2,
    name: "Forest Ink",
    mode: "Light",
    description:
      "Soft warm-paper surfaces with deep botanical emerald accents—calm, grounded, and readable.",
    tokens: {
      bg: "#fafaf8",
      card: "#f3f4ef",
      cardSoft: "#eceee7",
      border: "#dfe3d8",
      text: "#142018",
      muted: "#415246",
      dim: "#526357",
      accent: "#166534",
      accentSoft: "#edf9f0",
      onAccent: "#ffffff",
    },
  },
  {
    number: 3,
    name: "Warm Terracotta",
    mode: "Light",
    description:
      "Subtle parchment backgrounds and earthy burnt-terracotta highlights with a warm humanist tone.",
    tokens: {
      bg: "#fbf8f3",
      card: "#f4efe6",
      cardSoft: "#ede6da",
      border: "#e2d9cb",
      text: "#1c1917",
      muted: "#57534e",
      dim: "#645e58",
      accent: "#a14207",
      accentSoft: "#fef4e6",
      onAccent: "#ffffff",
    },
  },
  {
    number: 4,
    name: "Midnight Terminal",
    mode: "Dark",
    description:
      "Deep obsidian charcoal surfaces with crisp emerald-mint accents inspired by modern developer terminals.",
    tokens: {
      bg: "#0b0e11",
      card: "#12161c",
      cardSoft: "#181d25",
      border: "#262e3a",
      text: "#f1f5f9",
      muted: "#a1aebf",
      dim: "#94a3b8",
      accent: "#34d399",
      accentSoft: "#112e26",
      onAccent: "#0b0e11",
    },
  },
  {
    number: 5,
    name: "Nordic Slate",
    mode: "Dark",
    description:
      "Cool slate-navy dark theme with bright sky-cyan accents and clean high-contrast hierarchy.",
    tokens: {
      bg: "#0f172a",
      card: "#162033",
      cardSoft: "#1e293b",
      border: "#2d3b52",
      text: "#f8fafc",
      muted: "#cbd5e1",
      dim: "#94a3b8",
      accent: "#38bdf8",
      accentSoft: "#132c44",
      onAccent: "#0f172a",
    },
  },
  {
    number: 6,
    name: "Obsidian Amber",
    mode: "Dark",
    description:
      "Warm charcoal-black surfaces with crisp golden-amber accents for a focused, low-glare studio feel.",
    tokens: {
      bg: "#121110",
      card: "#1a1816",
      cardSoft: "#23201d",
      border: "#332e29",
      text: "#f5f2eb",
      muted: "#c2bab0",
      dim: "#a89f94",
      accent: "#f59e0b",
      accentSoft: "#2b2110",
      onAccent: "#121110",
    },
  },
  {
    number: 7,
    name: "Violet Studio",
    mode: "Light",
    description:
      "Clean modern white canvas with crisp indigo-violet accents inspired by contemporary developer tools.",
    tokens: {
      bg: "#ffffff",
      card: "#f8f7ff",
      cardSoft: "#f1effe",
      border: "#e5e1f2",
      text: "#13111c",
      muted: "#4b465c",
      dim: "#5e5870",
      accent: "#5b21b6",
      accentSoft: "#f3f0ff",
      onAccent: "#ffffff",
    },
  },
  {
    number: 8,
    name: "Graphite Rose",
    mode: "Dark",
    description:
      "Neutral matte-graphite dark surfaces paired with luminous rose-coral highlights for a sharp modern look.",
    tokens: {
      bg: "#101012",
      card: "#18181b",
      cardSoft: "#222226",
      border: "#2e2e34",
      text: "#fafafa",
      muted: "#c4c4cc",
      dim: "#a1a1aa",
      accent: "#fb7185",
      accentSoft: "#2e151b",
      onAccent: "#101012",
    },
  },
];

const defaultPaletteTokens: PaletteTokens = {
  bg: "#ffffff",
  card: "#fafafa",
  cardSoft: "#f6f6f6",
  border: "#e5e5e5",
  text: "#111111",
  muted: "#555555",
  dim: "#666666",
  accent: "#d13226",
  accentSoft: "#fbe3e1",
  onAccent: "#ffffff",
};

const frameworkOptionsMarkdown = frameworkOptions
  .map(
    (f) =>
      `${f.number}. **${f.name}${f.recommended ? " (Recommended)" : ""}** — ${f.description}`,
  )
  .join("\n");

const buildPortfolioPrompt = `Build a fast, minimalist, purely static personal developer portfolio website inspired by johni.dev using TypeScript and my chosen JS/TS framework.

## Instructions (Follow in Order)
1. Present the **${frameworkOptions.length} framework options** below to me with their numbers and brief descriptions (Astro is recommended).
2. If I did not attach a LinkedIn profile PDF export (or left details blank below), mention in the same message that I may optionally share them—or simply pick a framework to build right away with placeholders.
3. **Stop and ask me to choose my preferred framework (1–${frameworkOptions.length})**—or let me name another framework—**before creating any files**.
4. Once I confirm my framework choice, scaffold and build the static portfolio immediately using any information I provided and clean placeholders for anything left unspecified.

## Framework Options

${frameworkOptionsMarkdown}

## 1. Use My Real Background & Placeholder Fallback
- If I attached a LinkedIn profile PDF (or pasted a resume/bio), extract my real name, headline, location, summary, work experience (companies, roles, dates, key achievements, tech stacks), education, and skills from it.
- Strict accuracy rule: Never fabricate realistic fake employers, dates, metrics, testimonials, or links disguised as real facts. Only present verified facts from my PDF and inputs as real data.
- Missing info & placeholders rule: If I do not attach a LinkedIn PDF or leave any fields in Section 2 blank / unchanged (still showing \`[...]\`), do **not** block or omit entire sections. Instead, populate every missing item in \`src/data/*.ts\` with clearly labeled, realistic-layout placeholders (e.g., \`Your Name\`, \`Role Title\`, \`Company Name\`, \`YYYY – Present\`, \`https://example.com\`, \`[Add a concise 1-sentence impact bullet]\`) and add brief \`// TODO: replace placeholder\` comments so the complete site renders cleanly and is easy to fill in later.

## 2. My Extra Details (Optional — fill in before running, or leave blank for placeholders)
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

## 3. Architecture & Data Separation
Keep all personal content in clean, typed data modules under src/data/ so the site is easy to maintain:
- src/data/site.ts (identity, hero copy, contact email, footer)
- src/data/connect.ts (social & writing profile cards)
- src/data/projects.ts (featured projects)
- src/data/studying.ts (active learning topics with expandable evidence links)
- src/data/experience.ts (chronological timeline of roles, dates, impact bullets, and stack)

## 4. Sections & UX to Build
1. **Top-right floating action**:
   - Circular GitHub repo link button fixed in the top-right corner with clean hover and focus states.
2. **Hero section**:
   - Portrait photo optimized with the chosen framework's image component or an optimized WebP <img> (explicit width/height, fetchpriority="high")—or a clean styled SVG/initials avatar placeholder in the same framed aspect ratio if no photo is provided—alongside years of experience and location.
   - Greeting + H1 with full name and subtle blinking accent cursor (aria-hidden).
   - Concise positioning paragraph + 3 high-signal career highlights.
   - Primary email CTA button + visible "Site last updated" date.
3. **Connect & Explore**: 2-column grid of clean profile cards with consistent SVG icons and external-link indicators.
4. **Featured Projects**: 2-column grid of project cards with framed 40x40 icons, title, description, and hover transitions.
5. **How I'm Studying**: Cards with expandable native <details> "Evidences" accordions linking to real repos, posts, or gists.
6. **My Experience**: Clean vertical timeline using <article> and <h3> headings, tabular-nums date ranges, 74ch max bullet measure, and tech stack per role.
7. **Custom 404 page** (noindex, clean link back to /).

## 5. Design, Accessibility & SEO / AI SEO Quality Bar
- **Color scheme (johni.dev default palette)**: Define and use the exact johni.dev color tokens in \`src/styles/tokens.css\` (we will optionally customize the color scheme in Step 2):
  - \`--bg: ${defaultPaletteTokens.bg}\` | \`--card: ${defaultPaletteTokens.card}\` | \`--card-soft: ${defaultPaletteTokens.cardSoft}\` | \`--border: ${defaultPaletteTokens.border}\`
  - \`--text: ${defaultPaletteTokens.text}\` | \`--muted: ${defaultPaletteTokens.muted}\` | \`--dim: ${defaultPaletteTokens.dim}\`
  - \`--accent: ${defaultPaletteTokens.accent}\` | \`--accent-soft: ${defaultPaletteTokens.accentSoft}\` | \`--on-accent: ${defaultPaletteTokens.onAccent}\`
- **Favicon (full-name initials)**: Generate a crisp \`public/favicon.svg\` (and optional PNG/ICO/apple-touch-icon fallbacks) displaying the initials of my full name (e.g., \`JDM\` for "Johni Douglas Marangon", or \`YN\` if full name is still a placeholder) in bold monospace lettering on a rounded square styled with the johni.dev color scheme, and link it in \`<head>\`.
- **Typography & contrast**: Self-hosted JetBrains Mono (latin subset), clear hierarchy, WCAG AA contrast (>= 4.5:1 for all text, muted labels, dates, and accent links), visible :focus-visible rings, themed ::selection, and full prefers-reduced-motion support.
- **Responsive**: Clean layout on desktop (1440px) and mobile (390px) with no horizontal overflow and comfortable touch targets.
- **Technical & AI SEO**:
  - Static HTML with <main>, single <h1>, and logical h1 -> h2 -> h3 outline.
  - Canonical URL, Open Graph + Twitter Card tags, and working links to the generated initials favicon / apple-touch-icon.
  - JSON-LD @graph with WebSite, ProfilePage, and Person (including sameAs links, jobTitle, address, worksFor, knowsAbout) derived from src/data/.
  - public/robots.txt with wildcard allow + Sitemap pointer.
  - Build-time /sitemap.xml and /llms.txt generated directly from src/data/ (with /llms.txt linked in <head> and footer).
  - Immutable Cache-Control headers for hashed static build assets (e.g., /_astro/*, /_next/static/*, /_app/immutable/*, /_nuxt/*, or /assets/*).

## 6. Verification Before Finishing
- Run the static production build and fix any TypeScript, framework, or CSS errors.
- Check that every provided fact, date, and link matches my LinkedIn PDF and inputs without inventing claims, and ensure any missing info uses clearly labeled placeholders.
- List every file in \`src/data/\` (and any portrait photo path) that still contains placeholders so I know exactly what to replace.
- Verify responsive layout on desktop and mobile and confirm /robots.txt, /sitemap.xml, /llms.txt, and JSON-LD render cleanly.`;

const paletteOptionsMarkdown = colorPalettes
  .map(
    (p) =>
      `${p.number}. **${p.name} (${p.mode})** — ${p.description}
   - \`--bg: ${p.tokens.bg}\` | \`--card: ${p.tokens.card}\` | \`--card-soft: ${p.tokens.cardSoft}\` | \`--border: ${p.tokens.border}\`
   - \`--text: ${p.tokens.text}\` | \`--muted: ${p.tokens.muted}\` | \`--dim: ${p.tokens.dim}\`
   - \`--accent: ${p.tokens.accent}\` | \`--accent-soft: ${p.tokens.accentSoft}\` | \`--on-accent: ${p.tokens.onAccent}\``,
  )
  .join("\n\n");

const customizeColorsPrompt = `Now let's customize the color scheme of the portfolio we just built.

## Instructions (Follow in Order)
1. Present the **8 color palette options** below to me with their names, modes (Light/Dark), and brief descriptions.
2. **Stop and ask me to choose my preferred option (1–8)**—or let me request custom tweaks—**before editing any files**.
3. Only after I confirm my choice, apply the selected palette across the entire site:
   - Update your CSS tokens file (e.g., \`src/styles/tokens.css\`) with all selected CSS custom properties (\`--bg\`, \`--card\`, \`--card-soft\`, \`--border\`, \`--text\`, \`--muted\`, \`--dim\`, \`--accent\`, \`--accent-soft\`, and \`--on-accent\`).
   - Replace any hardcoded accent shadows, tinted borders, or button text colors (such as primary CTA buttons, accent badges, and callout boxes) so foreground text on accent surfaces uses \`var(--on-accent)\` and shadows match the chosen theme.
   - If I chose a dark palette, set \`color-scheme: dark;\` on \`:root\` and ensure focus rings, backdrop scrims, scrollbars, and card elevation remain crisp and legible.
   - Verify WCAG AA contrast (>= 4.5:1 for body, muted, dim, accent links, and button labels) and run the production build to confirm zero errors.

## Color Palette Options

${paletteOptionsMarkdown}`;

export const promptPage = {
  path: "/prompt/",
  title: "Build Your Own Portfolio Prompt — Johni Douglas Marangon",
  description:
    "Two-step copy-paste AI prompts to recreate johni.dev as a static portfolio in Astro or another JS/TS framework using your LinkedIn PDF export and eight WCAG-accessible color palettes.",
  heading: "Build your own version of this portfolio",
  intro:
    "Follow these two sequential prompts in your AI coding agent (Antigravity, Claude Code, Cursor, Codex, or ChatGPT) to pick your JS/TS framework, build your static portfolio, and customize its color scheme.",
  linkedinTip: {
    badge: "Recommended",
    title: "Upload your LinkedIn profile PDF export with Step 1",
    body: "Exporting your profile as a PDF gives the AI accurate career details—or skip it to generate the site with clearly labeled placeholders you can edit later.",
    steps: [
      "Open your LinkedIn profile, click Resources (or More), and select Save to PDF.",
      "Copy Step 1 below, paste it into your AI coding assistant with your LinkedIn PDF attached (plus your portrait photo and extra links), and choose your framework when prompted.",
      "Once your static site builds cleanly, run Step 2 to preview eight color palettes and apply your favorite.",
    ],
  },
  copyLabel: "Copy prompt",
  copiedLabel: "Copied!",
  steps: [
    {
      id: "build-portfolio",
      stepNumber: 1,
      title: "Step 1 — Build your portfolio",
      hint: "Paste first with your LinkedIn PDF — the AI asks you to pick a framework",
      promptText: buildPortfolioPrompt,
    },
    {
      id: "customize-colors",
      stepNumber: 2,
      title: "Step 2 — Customize the color scheme",
      hint: "Paste next — the AI presents 8 palettes and waits for your pick before editing",
      promptText: customizeColorsPrompt,
      showPalettes: true,
    },
  ] satisfies PromptStep[],
} as const;
