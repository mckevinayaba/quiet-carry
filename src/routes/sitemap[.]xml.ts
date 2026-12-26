import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

const BASE_URL = "https://thenoteyouneeded.today";

interface SitemapEntry {
  path: string;
  changefreq?: "daily" | "weekly" | "monthly";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/feelings", changefreq: "weekly", priority: "0.9" },
          { path: "/collections", changefreq: "monthly", priority: "0.8" },
          { path: "/create", changefreq: "monthly", priority: "0.8" },
          { path: "/organisations", changefreq: "monthly", priority: "0.6" },
          { path: "/support", changefreq: "monthly", priority: "0.7" },
        ];

        const { publicFilms } = await import("@/lib/films/public.server");
        entries.push({ path: "/films", changefreq: "weekly", priority: "0.9" });
        for (let offset = 0; ; offset += 24) {
          const films = await publicFilms(undefined, offset);
          for (const film of films)
            entries.push({ path: `/films/${film.slug}`, changefreq: "monthly", priority: "0.8" });
          if (films.length < 24) break;
        }
        const urls = entries.map((entry) =>
          [
            "  <url>",
            `    <loc>${BASE_URL}${entry.path}</loc>`,
            entry.changefreq ? `    <changefreq>${entry.changefreq}</changefreq>` : null,
            entry.priority ? `    <priority>${entry.priority}</priority>` : null,
            "  </url>",
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls,
          "</urlset>",
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
