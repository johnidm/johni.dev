export type StudyEvidence =
  | string
  | {
    text: string;
    link: {
      label: string;
      href: string;
    };
  };

export type StudyTopic = {
  title: string;
  description: string;
  evidences: StudyEvidence[];
};

export const studyingSection = {
  title: "How I'm studying",
  subtitle: "Topics I'm actively sharpening and how I put them into practice.",
  lastUpdated: "Dec 24, 2026",
} as const;

export const studyTopics: StudyTopic[] = [
  // {
  //   title: "Strategies to build high-scale messaging & streaming systems",
  //   description:
  //     "Designing resilient event-driven architectures that handle high throughput, backpressure, ordering guarantees, and fault tolerance.",
  //   evidences: [
  //     "Studying partitioning, consumer groups, and delivery semantics (at-least-once vs. effectively-once).",
  //     "Prototyping streaming pipelines and benchmarking throughput and latency bottlenecks.",
  //     "Reviewing postmortems and architecture write-ups from large-scale messaging systems.",
  //   ],
  // },
  {
    title: "Improve my development environments using AI tools",
    description:
      "Integrating AI agents, custom skills, and editor workflows to speed up coding, debugging, and repetitive engineering tasks without sacrificing quality.",
    evidences: [
      {
        text: "Building and maintaining a reusable agent skills repository:",
        link: {
          label: "johnidm/skills",
          href: "https://github.com/johnidm/skills",
        },
      },
      { text: "Share about my journey to improve my development environments using AI tools (Dec 6, 2026):", link: { label: "post on Medium", href: "https://medium.com/@johnidouglasmarangon/how-i-use-ai-agents-to-write-code-and-improve-my-skills-as-a-developer-6aa11a3bcbef" } },
    ],
  },
  // {
  //   title: "Speaking for non-technical users",
  //   description:
  //     "Explaining technical concepts clearly to non-technical users, arguing trade-offs behind technical decisions, and aligning engineering work with business goals.",
  //   evidences: [
  //     "Framing architecture decisions around user outcomes, risk, and cost rather than jargon.",
  //     "Writing concise updates and decision docs tailored to product and business stakeholders.",
  //     "Practicing clear storytelling when presenting roadmaps, demos, and incident summaries.",
  //   ],
  // },
  {
    title: "Interview strategies to get a job",
    description:
      "Preparing intentionally for technical, system design, and behavioral interviews to communicate experience clearly and consistently land strong engineering roles.",
    evidences: [
      {
        text: "Documenting notes and structured answers for HR and screening interview questions:",
        link: {
          label: "GitHub Gist",
          href: "https://gist.github.com/johnidm/6f91a813aef3b709564c6597d7b36f2b",
        },
      },
      {
        text: "Practicing data structures and algorithms coding problems:",
        link: {
          label: "LeetCode",
          href: "https://leetcode.com/u/johnidm/",
        },
      },
    ],
  },
];
