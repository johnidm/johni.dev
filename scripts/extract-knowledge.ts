import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectLinks } from "../src/data/connect.ts";
import { experience } from "../src/data/experience.ts";
import { promptPage } from "../src/data/prompt.ts";
import { github, projects } from "../src/data/projects.ts";
import { site } from "../src/data/site.ts";
import { studyingSection, studyTopics } from "../src/data/studying.ts";

const BASE_URL = "https://johni.dev";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.resolve(__dirname, "..", "knowledge");
const OUTPUT_FILE = path.join(OUTPUT_DIR, "johni.dev.md");

function buildKnowledgeDoc(): string {
  const currentJob = experience[0];
  const currentRole = currentJob?.roles[0];

  const lines: string[] = [
    `# ${site.fullName}`,
    "",
    `- **Full name:** ${site.fullName}`,
    `- **Preferred name:** ${site.hero.name}`,
    `- **Role:** ${site.jobTitle}`,
    ...(currentJob
      ? [
          `- **Current company:** ${currentJob.company}${currentRole ? ` (${currentRole.title}, ${currentJob.range})` : ` (${currentJob.range})`}`,
        ]
      : []),
    `- **Location:** ${site.locationText} (${site.hero.location})`,
    `- **Experience:** ${site.hero.years} (18+ years)`,
    `- **Email:** ${site.email.label}`,
    `- **Website:** ${BASE_URL}/`,
    `- **Last updated:** ${site.hero.lastUpdated} (${site.hero.lastUpdatedIso})`,
    "",
    "## Summary",
    "",
    `${site.hero.leadBefore}${site.hero.leadHighlight}${site.hero.leadAfter}`,
    "",
    site.description,
    "",
    "## Career Highlights",
    "",
    ...site.hero.highlights.map((item) => `- ${item}`),
    "",
    "## Core Areas of Expertise",
    "",
    ...site.knowsAbout.map((skill) => `- ${skill}`),
    "",
    "## Featured Projects",
    "",
    `More projects and experiments are available on [${github.label}](${github.href}).`,
    "",
  ];

  for (const project of projects) {
    lines.push(`### ${project.name}`);
    lines.push("");
    lines.push(project.description);
    lines.push("");

    if (project.href) {
      lines.push(`- **URL:** ${project.href}`);
    }

    for (const link of project.links ?? []) {
      const cleanLabel = link.label.replace(/\s*↗\s*$/, "").trim();
      lines.push(`- **${cleanLabel}:** ${link.href}`);
    }

    lines.push("");
  }

  lines.push(`## ${studyingSection.title}`);
  lines.push("");
  lines.push(studyingSection.subtitle);
  lines.push("");
  lines.push(`- **Last updated:** ${studyingSection.lastUpdated}`);
  lines.push("");

  for (const topic of studyTopics) {
    lines.push(`### ${topic.title}`);
    lines.push("");
    lines.push(topic.description);
    lines.push("");

    if (topic.evidences.length > 0) {
      lines.push("#### Evidences");
      lines.push("");
      for (const item of topic.evidences) {
        if (typeof item === "string") {
          lines.push(`- ${item}`);
        } else {
          lines.push(`- ${item.text} [${item.link.label}](${item.link.href})`);
        }
      }
      lines.push("");
    }
  }

  lines.push("## Contact, Profiles & Links");
  lines.push("");
  lines.push("### Direct Contact");
  lines.push("");
  lines.push(`- **Email:** ${site.email.label} (${site.email.href})`);
  lines.push(`- **Location:** ${site.locationText}`);
  lines.push("");
  lines.push("### Profiles & Social Links");
  lines.push("");
  for (const link of connectLinks) {
    lines.push(`- **${link.title}** (${link.subtitle}): ${link.href}`);
  }
  lines.push("");
  lines.push("### Site Pages & About This Portfolio");
  lines.push("");
  lines.push(`- **Home — ${site.fullName}:** ${BASE_URL}/ — ${site.description}`);
  lines.push(
    `- **Build Your Own Portfolio Prompt:** ${BASE_URL}${promptPage.path} — ${promptPage.description}`,
  );
  lines.push(`- **LLMs.txt:** ${BASE_URL}/llms.txt — Machine-readable portfolio summary`);
  lines.push(
    `- **Built by:** ${site.footer.builtByLabel} (${site.footer.builtByHref}) using AI tools, inspired by ${site.footer.inspiredByLabel} (${site.footer.inspiredByHref}).`,
  );
  lines.push(
    `- **Portfolio Source Code (${site.footer.sourceLabel}):** ${site.footer.sourceHref}`,
  );
  lines.push(
    "- **Architecture:** Static Astro site deployed on Netlify, with a serverless chat assistant powered by OpenAI's Responses API and Vector Store.",
  );
  lines.push("");

  return lines.join("\n");
}

await mkdir(OUTPUT_DIR, { recursive: true });
const content = buildKnowledgeDoc().trimEnd() + "\n";
await writeFile(OUTPUT_FILE, content, "utf8");
console.log(`Wrote ${path.relative(process.cwd(), OUTPUT_FILE)} (${content.length} chars)`);
