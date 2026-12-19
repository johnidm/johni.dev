export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  name: string;
  description: string;
  img?: string;
  href?: string;
  links?: ProjectLink[];
  featured?: boolean;
};

export const github = {
  href: "https://github.com/johnidm/",
  label: "my GitHub",
} as const;

export const projects: Project[] = [
  {
    name: "antenna show",
    description: "Antenna Show is a platform for creating and sharing antenna shows.",
    img: "https://antenna.show/logo/antenna-512.png",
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
    img: "https://raw.githubusercontent.com/johnidm/skills/refs/heads/main/maxresdefault.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/johnidm/skills" },
    ],
  }
];
