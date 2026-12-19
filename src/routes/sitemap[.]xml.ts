import { createFileRoute } from "@tanstack/react-router";

const SITE_URL = "https://pokedexle.com";
const ROUTES = [
  "",
  "/classic",
  "/whosthatpokemon",
  "/classic/unlimited",
  "/whosthatpokemon/unlimited",
  "/archive",
  "/about",
];

const SITEMAP_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join("\n")}
</urlset>
`;

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(SITEMAP_XML, {
          status: 200,
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
          },
        }),
    },
  },
});
