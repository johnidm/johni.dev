export type Role = {
  title: string;
  dateRange?: string;
  bullets: string[];
};

export type Job = {
  company: string;
  range: string;
  roles: Role[];
};

export const hide = false;

export const linkedin = {
  href: "https://www.linkedin.com/in/johnidouglas/",
  label: "LinkedIn",
} as const;

export const experience: Job[] = [
  {
    company: "Pipelore",
    range: "JUL 2025 — present",
    roles: [
      {
        title: "Senior Fullstack Engineer",
        bullets: [
          "Led backend modernization, full-stack web and mobile apps, RAG/WhatsApp AI agents, an MCP server, and GCP CI/CD pipelines for a proptech maintenance platform.",
          "Stack: Python, Django, Next.js, React Native, Expo, MCP, RAG, LLMs, GenAI, WhatsApp, GCP, Docker, GitHub Actions.",
        ],
      },
    ],
  },
  {
    company: "Softplan",
    range: "SEP 2019 — FEB 2026",
    roles: [
      {
        title: "Senior Backend Engineer",
        bullets: [
          "Built and scaled AI-driven backend systems for legal and government software, including LLM/MCP integrations, NLP models, vector search, and a distributed speech-to-text pipeline.",
          "Stack: Python, FastAPI, Flask, Celery, RabbitMQ, Java, NestJS, Angular, C#, OpenAI, Gemini, Grok, Claude AI, OpenRouter, FastMCP, Keycloak, Scikit-learn, spaCy, NLTK, ChromaDB, Kaldi, Vosk, Whisper, AWS, S3, Docker, Kubernetes, ArgoCD.",
        ],
      },
    ],
  },
  {
    company: "Agriness",
    range: "FEB 2019 — SEP 2019",
    roles: [
      {
        title: "Full-Stack Engineer · Tech Lead",
        bullets: [
          "Led mobile product initiatives end-to-end and mentored the mobile team building farm management solutions.",
          "Stack: Python, Django, Node.js, React Native, AWS.",
        ],
      },
    ],
  },
  {
    company: "Softplan Planejamento e Sistemas",
    range: "MAY 2017 — FEB 2019",
    roles: [
      {
        title: "Full-Stack Engineer · Tech Lead",
        bullets: [
          "Led technical direction for a mobile project, mentored developers, and integrated modern mobile/backend stacks with legacy systems.",
          "Stack: Python, Django REST Framework, React Native, TypeScript, Angular, RabbitMQ, PostgreSQL, Delphi, Docker.",
        ],
      },
    ],
  },
  {
    company: "Smarket Solutions",
    range: "SEP 2016 — MAY 2017",
    roles: [
      {
        title: "Frontend Developer",
        bullets: [
          "Architected and built a retail promotional-analytics frontend platform from scratch while supporting backend engineering.",
          "Stack: Angular, JavaScript, Python, Django, Django REST Framework, PostgreSQL, AWS.",
        ],
      },
    ],
  },
  {
    company: "Contentools",
    range: "APR 2015 — SEP 2016",
    roles: [
      {
        title: "Full Stack Engineer",
        bullets: [
          "Developed full-stack features and drove code quality and refactoring initiatives for a content marketing management platform.",
          "Stack: Python, Django, Django REST Framework, Celery, AngularJS, JavaScript, Heroku.",
        ],
      },
    ],
  },
  {
    company: "9bits Soluções",
    range: "OCT 2014 — FEB 2015",
    roles: [
      {
        title: "Web Developer",
        bullets: [
          "Spearheaded a proof-of-concept buyer–seller matching web platform for SMBs.",
          "Stack: PHP, Zend Framework, JavaScript, jQuery, HTML, CSS.",
        ],
      },
    ],
  },
  {
    company: "Universidade do Oeste de Santa Catarina",
    range: "JAN 2014 — DEC 2014",
    roles: [
      {
        title: "Temporary Lecturer — B.S. in Computer Science",
        bullets: [
          'Taught Compilers, Data Structures II, and Programming Languages 101, and authored the Portuguese e-book "Compiladores para Humanos".',
          "Topics: Compilers, Data Structures, Algorithms, Programming Languages.",
        ],
      },
    ],
  },
  {
    company: "Microsys Sistemas Ltda",
    range: "SEP 2013 — OCT 2014",
    roles: [
      {
        title: "Software Developer",
        bullets: [
          "Developed customizable ERP business process management software and contributed to system architecture.",
          "Stack: Delphi, Firebird, PostgreSQL.",
        ],
      },
    ],
  },
  {
    company: "Sysmo Sistemas Ltda",
    range: "FEB 2008 — SEP 2013",
    roles: [
      {
        title: "Software Developer",
        bullets: [
          "Progressed from trainee to core developer on a supermarket and wholesale Point of Sale (POS) system, building hardware peripheral protocols and compliance features.",
          "Stack: Delphi, Firebird, PostgreSQL, Kylix, Wine, Scrum.",
        ],
      },
    ],
  },
];
