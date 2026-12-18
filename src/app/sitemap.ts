import type { MetadataRoute } from "next";

const SITE_URL = "https://pokedexle.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
    },
    {
      url: `${SITE_URL}/classic`,
    },
    {
      url: `${SITE_URL}/whosthatpokemon`,
    },
    {
      url: `${SITE_URL}/classic/unlimited`,
    },
    {
      url: `${SITE_URL}/whosthatpokemon/unlimited`,
    },
    {
      url: `${SITE_URL}/archive`,
    },
    {
      url: `${SITE_URL}/about`,
    },
  ];
}
