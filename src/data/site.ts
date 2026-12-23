export const site = {
  title: "Johni Douglas Marangon — Senior Software Engineer",
  description: "Portfolio and blog of Johni Douglas Marangon, senior software engineer.",
  hero: {
    intro: "Hi! I'm",
    name: "Johni",
    years: "software engineer since 2008 👨‍💻",
  },
  email: {
    label: "johni.douglas.marangon@gmail.com",
    href: "mailto:johni.douglas.marangon@gmail.com",
  },
  chat: {
    assistantName: "Your Name's Assistant",
    greeting:
      "Hi! 👋 I'm Your Name's assistant. Ask about their experience, projects or tech stack.",
    suggestions: [
      "What projects has he built?",
      "Does he have backend experience?",
      "What technologies does he know?",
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
