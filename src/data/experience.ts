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

export const hide = true;

export const experience: Job[] = [
  {
    company: "Current Company 🇪🇺",
    range: "APR 2025 — present",
    roles: [
      {
        title: "Senior Software Engineer",
        bullets: [
          "Measurable achievement with a number and concrete impact of your work.",
          "Another relevant delivery, highlighting the technology used.",
        ],
      },
    ],
  },
  {
    company: "Previous Company",
    range: "NOV 2024 — APR 2025",
    roles: [
      {
        title: "Senior Software Engineer",
        bullets: [
          "Measurable achievement with a number and concrete impact of your work.",
          "Another relevant delivery, highlighting the technology used.",
        ],
      },
    ],
  },
  {
    company: "Previous Company",
    range: "MAR 2023 — NOV 2024",
    roles: [
      {
        title: "Software Engineer",
        bullets: [
          "Measurable achievement with a number and concrete impact of your work.",
        ],
      },
    ],
  },
  {
    company: "First Company",
    range: "JAN 2019 — MAR 2023",
    roles: [
      {
        title: "Software Engineer",
        dateRange: "JAN 2022 - MAR 2023",
        bullets: [
          "Measurable achievement with a number and concrete impact of your work.",
        ],
      },
      {
        title: "Data Engineer · Data Team",
        dateRange: "JAN 2019 - JAN 2022",
        bullets: [
          "Measurable achievement with a number and concrete impact of your work.",
        ],
      },
    ],
  },
];
