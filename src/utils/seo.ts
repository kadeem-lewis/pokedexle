import { SITE_URL } from "@/constants";

type SeoOptions = {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
};

export const seo = ({ title, description, path, noIndex }: SeoOptions) => {
  const url = `${SITE_URL}${path}`;

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      ...(noIndex ? [{ name: "robots", content: "noindex, follow" }] : []),
    ],
    links: noIndex ? [] : [{ rel: "canonical", href: url }],
  };
};
