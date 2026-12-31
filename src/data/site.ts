export const site = {
  fullName: "Johni Douglas Marangon",
  jobTitle: "Senior Software Engineer",
  locationText: "Florianópolis, Santa Catarina, Brazil",
  title: "Johni Douglas Marangon — Senior Software Engineer",
  description:
    "Johni Douglas Marangon — Senior Software Engineer (18+ yrs) in Florianópolis, Brazil. Scalable backend systems, full-stack apps, and AI/LLM platforms.",
  knowsAbout: [
    "Backend Engineering",
    "Software Architecture",
    "Python",
    "Django",
    "FastAPI",
    "TypeScript",
    "Next.js",
    "React Native",
    "AI Agents",
    "Large Language Models (LLMs)",
    "Retrieval-Augmented Generation (RAG)",
    "Model Context Protocol (MCP)",
    "Cloud Infrastructure",
    "Docker",
    "Kubernetes",
  ],
  hero: {
    intro: "Hi! I'm",
    name: "Johni",
    years: "software engineer since 2008 👨‍💻",
    leadBefore: "Software Engineer with ",
    leadHighlight: "18+ years of experience",
    leadAfter:
      " building scalable backend systems, full-stack products, and AI-powered platforms.",
    highlights: [
      "Hands-on across backend modernization, cloud infrastructure, web & mobile apps, and AI agents.",
      "Experience spanning legal, government, proptech, agriculture, retail, and enterprise platforms.",
      "Passionate about moving between code, architecture decisions, and helping teams ship with clarity.",
    ],
    location: "Based in Florianópolis, Brazil 🇧🇷",
    lastUpdated: "Dec 23, 2026",
    lastUpdatedIso: "2026-12-23",
  },
  email: {
    label: "johni.douglas.marangon@gmail.com",
    href: "mailto:johni.douglas.marangon@gmail.com",
  },
  chat: {
    buttonLabel: "Chat With Me",
    assistantName: "Johni",
    headline: "Hi! How can I help?",
    greeting:
      "Ask about Johni's 18+ years in backend engineering, AI/LLM systems, architecture, or projects.",
    placeholder: "Ask about experience, projects, or stack...",
    disclaimer:
      "AI-generated content may be inaccurate. Chats are saved to improve answers.",
    suggestionsLabel: "Suggested questions — click to run",
    suggestions: [
      { label: "Projects", question: "What projects has he built?" },
      { label: "AI & LLMs", question: "Tell me about his AI & LLM work" },
      { label: "Backend stack", question: "What is his backend tech stack?" },
      { label: "Experience", question: "Summarize his career experience" },
      {
        label: "Leadership",
        question: "What is his experience as a tech lead and mentor?",
      },
      {
        label: "Studying now",
        question: "What is he currently studying and building?",
      },
    ],
  },
  footer: {
    builtByLabel: "Johni Douglas Marangon",
    builtByHref: "https://www.linkedin.com/in/johnidouglas/",
    inspiredByLabel: "Yudi Ganeko",
    inspiredByHref: "https://yudiganeko.com/",
    sourceLabel: "GitHub",
    sourceHref: "https://github.com/johnidm/johni.dev",
  },
} as const;

export type Site = typeof site;

export const DEFAULT_SITE_ORIGIN = "https://johni.dev";

export function getSiteOrigin(siteUrl?: URL): string {
  return (siteUrl ?? new URL(DEFAULT_SITE_ORIGIN)).toString().replace(/\/$/, "");
}
