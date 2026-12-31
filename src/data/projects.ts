export type ProjectLink = {
  label: string;
  href: string;
};

export type ProjectImageKey = "antenna" | "skills";

export type Project = {
  name: string;
  description: string;
  img?: ProjectImageKey;
  href?: string;
  links?: ProjectLink[];
  featured?: boolean;
};

export const github = {
  href: "https://github.com/johnidm/",
  label: "GitHub",
} as const;

export const projects: Project[] = [
  {
    name: "antenna show",
    description: "Antenna Show is a platform for creating and sharing antenna shows.",
    img: "antenna",
    featured: false,
    links: [
      { label: "GitHub", href: "https://github.com/johnidm/antenna" },
      { label: "Open site ↗", href: "https://antenna.show/" },
    ],
  },
  {
    name: "My Personal Skills",
    description:
      "My personal agent skills for AI tools.",
    img: "skills",
    links: [
      { label: "GitHub", href: "https://github.com/johnidm/skills" },
    ],
  }
];
