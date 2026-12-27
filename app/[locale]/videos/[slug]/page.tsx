import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales, localeTag, type Locale } from "@/lib/i18n/config";
import {
  absoluteUrl,
  decodeSlug,
  buildAlternates,
  localizedPath,
  breadcrumbListJsonLd,
  HOME_BREADCRUMB_LABEL,
  PAGE_BREADCRUMB_LABEL,
} from "@/lib/seo";
import { videoObjectJsonLd } from "@/lib/seoStructuredData";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { getVideos } from "@/lib/cms/publicContent";
import { getFinalCtaSettings } from "@/lib/cms/publicSettings";
import { siteContent } from "@/data/site";
import { Button } from "@/components/ui/Button";
import { CTASection } from "@/components/home/CTASection";

export async function generateStaticParams() {
  const videos = await getVideos();
  return videos.map((video) => ({ slug: video.slug }));
}

// Every slug is known at build time (static export, no server) — any other
// slug is a 404 rather than an on-demand render.
export const dynamicParams = false;

async function findVideo(slug: string) {
  const videos = await getVideos();
  return videos.find((video) => video.slug === slug) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const video = await findVideo(slug);
  if (!video) return {};

  const title = video.title[locale];
  const description = video.description[locale];
  const path = `videos/${slug}`;
  const canonical = absoluteUrl(localizedPath(locale, path));
  const image = video.thumbnail.src.startsWith("http") ? video.thumbnail.src : absoluteUrl(video.thumbnail.src);

  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    openGraph: {
      type: "video.other",
      url: canonical,
      siteName: "Dr. Islam Mousa",
      title,
      description,
      locale: localeTag[locale],
      alternateLocale: locales.filter((loc) => loc !== locale).map((loc) => localeTag[loc]),
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function VideoDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;

  const [video, cta] = await Promise.all([findVideo(slug), getFinalCtaSettings()]);
  if (!video) notFound();

  const url = absoluteUrl(localizedPath(locale, `videos/${slug}`));
  const videosUrl = absoluteUrl(localizedPath(locale, "videos"));
  const thumbnailUrl = video.thumbnail.src.startsWith("http") ? video.thumbnail.src : absoluteUrl(video.thumbnail.src);

  return (
    <>
      <JsonLd
        data={[
          videoObjectJsonLd({
            locale,
            url,
            name: video.title[locale],
            description: video.description[locale],
            thumbnailUrl,
            uploadDate: video.publishedAt || null,
            durationSeconds: video.durationSeconds ?? null,
            contentUrl: video.src || null,
            embedUrl: null,
          }),
          breadcrumbListJsonLd([
            { name: HOME_BREADCRUMB_LABEL[locale], url: absoluteUrl(localizedPath(locale, "")) },
            { name: PAGE_BREADCRUMB_LABEL.videos[locale], url: videosUrl },
            { name: video.title[locale], url },
          ]),
        ]}
      />

      <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs
            items={[
              { label: HOME_BREADCRUMB_LABEL[locale], href: `/${locale}` },
              { label: PAGE_BREADCRUMB_LABEL.videos[locale], href: `/${locale}/videos` },
              { label: video.title[locale] },
            ]}
          />

          {/* Server-rendered in the initial HTML — unlike the old modal-gated
              player, a crawler (or a no-JS visitor) sees the real video
              reference without any click first. */}
          <div className="w-full overflow-hidden rounded-3xl bg-black">
            {video.src ? (
              <video controls playsInline poster={video.thumbnail.src} className="aspect-video w-full bg-black">
                <source src={video.src} />
                <track kind="captions" />
              </video>
            ) : (
              <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-gradient-brand p-8 text-center text-white">
                <p className="max-w-sm text-sm font-medium">{siteContent.actions.videoComingSoon[locale]}</p>
              </div>
            )}
          </div>

          <span className="mt-6 inline-block text-xs font-semibold uppercase tracking-wide text-brand-blue">
            {video.category[locale]}
          </span>
          <h1 className="mt-2 text-3xl font-bold text-brand-ink sm:text-4xl lg:text-[2.75rem]">{video.title[locale]}</h1>
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-brand-muted sm:text-lg">{video.description[locale]}</p>

          <div className="mt-10">
            <Button href={`/${locale}/videos`} variant="secondary" withArrow>
              {siteContent.actions.viewAllVideos[locale]}
            </Button>
          </div>
        </div>
      </section>

      <CTASection locale={locale} content={cta} />
    </>
  );
}
