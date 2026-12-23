import type { APIRoute } from "astro";
import { site } from "../data/site";

export const prerender = true;

export const GET: APIRoute = ({ site: astroSite }) => {
  const baseUrl = (astroSite ?? new URL("https://johni.dev")).toString().replace(/\/$/, "");
  const lastmod = site.hero.lastUpdatedIso;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${lastmod}</lastmod>
  </url>
  <url>
    <loc>${baseUrl}/prompt/</loc>
    <lastmod>${lastmod}</lastmod>
  </url>
</urlset>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
