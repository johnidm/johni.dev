export type ConnectIcon = "linkedin" | "github" | "youtube" | "blog";

export type ConnectLink = {
  title: string;
  subtitle: string;
  href: string;
  icon: ConnectIcon;
};

export const connectLinks: ConnectLink[] = [
  {
    title: "LinkedIn",
    subtitle: "Say hi — let's connect",
    href: "https://www.linkedin.com/in/johnidouglas/",
    icon: "linkedin",
  },
  {
    title: "GitHub",
    subtitle: "Source code & issues",
    href: "https://github.com/johnidm/",
    icon: "github",
  },
  {
    title: "YouTube",
    subtitle: "Channel & videos",
    href: "https://www.youtube.com/@johnidouglasmarangon",
    icon: "youtube",
  },
  {
    title: "Blog",
    subtitle: "Articles on Medium",
    href: "https://medium.com/@johnidouglasmarangon",
    icon: "blog",
  },
];
