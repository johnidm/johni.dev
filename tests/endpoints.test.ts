import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { GET as getLlms } from "../src/pages/llms.txt.ts";
import { GET as getSitemap } from "../src/pages/sitemap.xml.ts";
import { DEFAULT_SITE_ORIGIN, getSiteOrigin, site } from "../src/data/site.ts";
import { connectLinks } from "../src/data/connect.ts";
import { projects } from "../src/data/projects.ts";
import { experience } from "../src/data/experience.ts";
import { promptPage } from "../src/data/prompt.ts";

const astroSite = new URL("https://johni.dev");

describe("llms.txt endpoint", () => {
  it("returns UTF-8 plain text aligned with site, projects, links, and experience data", async () => {
    const response = await getLlms({ site: astroSite } as Parameters<typeof getLlms>[0]);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Content-Type"), "text/plain; charset=utf-8");

    const body = await response.text();
    assert.match(body, new RegExp(`^# ${site.fullName}`));
    assert.ok(body.includes(site.description));
    assert.ok(body.includes(site.hero.lastUpdatedIso));
    assert.ok(body.includes(`https://johni.dev${promptPage.path}`));

    for (const link of connectLinks) {
      assert.ok(body.includes(link.href), `missing connect link ${link.href}`);
    }
    for (const project of projects) {
      assert.ok(body.includes(project.name), `missing project ${project.name}`);
    }
    for (const job of experience) {
      assert.ok(body.includes(job.company), `missing company ${job.company}`);
    }
  });
});

describe("sitemap.xml endpoint", () => {
  it("returns valid XML with trailing-slash canonical URLs and lastmod", async () => {
    const response = await getSitemap({ site: astroSite } as Parameters<typeof getSitemap>[0]);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Content-Type"), "application/xml; charset=utf-8");

    const xml = await response.text();
    assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
    assert.ok(xml.includes("<loc>https://johni.dev/</loc>"));
    assert.ok(xml.includes(`<loc>https://johni.dev${promptPage.path}</loc>`));
    assert.ok(xml.includes(`<lastmod>${site.hero.lastUpdatedIso}</lastmod>`));
  });
});

describe("getSiteOrigin", () => {
  it("normalizes trailing slashes and falls back to DEFAULT_SITE_ORIGIN", () => {
    assert.equal(getSiteOrigin(new URL("https://johni.dev/")), "https://johni.dev");
    assert.equal(
      getSiteOrigin(new URL("https://preview.johni.dev")),
      "https://preview.johni.dev",
    );
    assert.equal(getSiteOrigin(undefined), DEFAULT_SITE_ORIGIN);
  });
});
