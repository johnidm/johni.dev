import type { APIRoute } from "astro";
import { site } from "../data/site";
import { connectLinks } from "../data/connect";
import { projects } from "../data/projects";
import { studyTopics } from "../data/studying";
import { experience } from "../data/experience";
import { promptPage } from "../data/prompt";

export const prerender = true;

export const GET: APIRoute = ({ site: astroSite }) => {
  const baseUrl = (astroSite ?? new URL("https://johni.dev")).toString().replace(/\/$/, "");

  const lines: string[] = [
    `# ${site.fullName}`,
    "",
    `> ${site.description}`,
    "",
    `- Role: ${site.jobTitle}`,
    `- Location: ${site.locationText}`,
    `- Experience: Software engineer since 2008 (18+ years)`,
    `- Website: ${baseUrl}/`,
    `- Email: ${site.email.label}`,
    `- Last updated: ${site.hero.lastUpdatedIso}`,
    "",
    "## Summary",
    "",
    `${site.hero.leadBefore}${site.hero.leadHighlight}${site.hero.leadAfter}`,
    "",
    ...site.hero.highlights.map((item) => `- ${item}`),
    "",
    "## Site Pages",
    "",
    `- [Home — ${site.fullName}](${baseUrl}/): ${site.description}`,
    `- [Build Your Own Portfolio Prompt](${baseUrl}${promptPage.path}): ${promptPage.description}`,
    "",
    "## Profiles & Links",
    "",
    ...connectLinks.map((link) => `- [${link.title}](${link.href}): ${link.subtitle}`),
    "",
    "## Featured Projects",
    "",
    ...projects.map((project) => {
      const linkList = (project.links ?? [])
        .map((l) => `[${l.label}](${l.href})`)
        .join(" | ");
      return `- **${project.name}**: ${project.description}${linkList ? ` (${linkList})` : ""}`;
    }),
    "",
    "## Currently Studying",
    "",
    ...studyTopics.flatMap((topic) => [
      `### ${topic.title}`,
      topic.description,
      ...topic.evidences.map((ev) =>
        typeof ev === "string"
          ? `- ${ev}`
          : `- ${ev.text} [${ev.link.label}](${ev.link.href})`,
      ),
      "",
    ]),
    "## Experience",
    "",
    ...experience.flatMap((job) => [
      `### ${job.company} (${job.range})`,
      ...job.roles.flatMap((role) => [
        `- **${role.title}**${role.dateRange ? ` (${role.dateRange})` : ""}`,
        ...role.bullets.map((bullet) => `  - ${bullet}`),
      ]),
      "",
    ]),
  ];

  return new Response(lines.join("\n").trimEnd() + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
