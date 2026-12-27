import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { buildPageMetadata, breadcrumbJsonLd, webPageJsonLd } from "@/lib/seo";
import { getPageSeo } from "@/lib/cms/publicSeo";
import { JsonLd } from "@/components/seo/JsonLd";
import { getVideosHero } from "@/lib/cms/publicSections";
import { getVideos } from "@/lib/cms/publicContent";
import { getFinalCtaSettings, getContactInfo, getSocialLinks } from "@/lib/cms/publicSettings";

import { Hero } from "@/components/home/Hero";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { VideoCard, toVideoLightboxItem } from "@/components/home/VideoCard";
import { VideoLightboxProvider } from "@/components/ui/VideoLightboxProvider";
import { CTASection } from "@/components/home/CTASection";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  return buildPageMetadata(locale, "videos", await getPageSeo("videos"));
}

export default async function VideosPage({ params }: PageProps<"/[locale]/videos">) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const localeRoot = `/${locale}`;

  const [hero, videos, cta, contactInfo, socialLinks] = await Promise.all([
    getVideosHero(),
    getVideos(),
    getFinalCtaSettings(),
    getContactInfo(),
    getSocialLinks(),
  ]);

  const seo = await getPageSeo("videos");

  return (
    <>
      <JsonLd data={[webPageJsonLd(locale, "videos", seo.title[locale], seo.description[locale]), breadcrumbJsonLd(locale, "videos")]} />
      <Hero
        locale={locale}
        content={hero.content}
        primaryCta={{ label: hero.primaryCta.label, href: `${localeRoot}${hero.primaryCta.url}` }}
        secondaryCta={{ label: hero.secondaryCta.label, href: `${localeRoot}${hero.secondaryCta.url}` }}
        contactInfo={contactInfo}
        socialLinks={socialLinks}
      />

      <section className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8" aria-labelledby="video-library-heading">
        <div className="mx-auto max-w-7xl">
          {/* The grid previously had only an `aria-label`, so the heading
              structure skipped from the page's H1 straight to each card's
              H3 with no H2 in between (unlike Services/Articles, which both
              have one here). This reuses the page's own existing "Video
              Library" / "مكتبة الفيديو" copy (lib/cms/publicSections.ts's
              videos hero `eyebrow`) rather than inventing new wording. */}
          <SectionHeader locale={locale} headingId="video-library-heading" title={hero.content.eyebrow} />
          <VideoLightboxProvider locale={locale} items={videos.map((video) => toVideoLightboxItem(video, locale))}>
          <Stagger className="mt-12 flex flex-wrap justify-center gap-6">
            {videos.map((video) => (
              <StaggerItem key={video.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
                <VideoCard video={video} locale={locale} />
              </StaggerItem>
            ))}
          </Stagger>
          </VideoLightboxProvider>
        </div>
      </section>

      <CTASection locale={locale} content={cta} />
    </>
  );
}
