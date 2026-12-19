export type Resource = {
  title: string;
  name: string;
  href: string;
};

export const resources: Resource[] = [
  {
    title: "Job platform",
    name: "To land my next role.",
    href: "#",
  },
  {
    title: "Course or school",
    name: "Where I'm studying programming.",
    href: "#",
  },
];

export const resourceDisclosures = [
  "I'm a customer of <strong>all</strong> of them: I paid, used and liked each one. In my opinion, they're the best in their niche.",
  "The links above are affiliate links: if you buy through them, I earn a commission — at no extra cost to you.",
] as const;
