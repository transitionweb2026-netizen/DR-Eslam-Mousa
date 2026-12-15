import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { PUBLIC_PATHS, absoluteUrl, buildAlternates, localizedPath } from "@/lib/seo";
import { getServices, getConditions, getArticles, getVideos } from "@/lib/cms/publicContent";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries = PUBLIC_PATHS.flatMap((path) =>
    locales.map((locale) => ({
      url: absoluteUrl(localizedPath(locale, path)),
      alternates: { languages: buildAlternates(locale, path).languages },
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    }))
  );

  // The per-item detail routes (/services/[slug], /conditions/[slug],
  // /articles/[slug], /videos/[slug]) are real, indexable pages too — list
  // them here the same way, reusing the same CMS data the pages themselves
  // render from.
  const [services, conditions, articles, videos] = await Promise.all([
    getServices(),
    getConditions(),
    getArticles(),
    getVideos(),
  ]);

  const detailEntries = [
    ...services.map((item) => ({ prefix: "services", slug: item.slug })),
    ...conditions.map((item) => ({ prefix: "conditions", slug: item.slug })),
    ...articles.map((item) => ({ prefix: "articles", slug: item.slug })),
    ...videos.map((item) => ({ prefix: "videos", slug: item.slug })),
  ].flatMap(({ prefix, slug }) =>
    locales.map((locale) => {
      const path = `${prefix}/${slug}`;
      return {
        url: absoluteUrl(localizedPath(locale, path)),
        alternates: { languages: buildAlternates(locale, path).languages },
        changeFrequency: "monthly" as const,
        priority: 0.6,
      };
    })
  );

  return [...staticEntries, ...detailEntries];
}
