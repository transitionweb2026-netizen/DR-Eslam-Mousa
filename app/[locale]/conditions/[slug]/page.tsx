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
import { medicalWebPageJsonLd } from "@/lib/seoStructuredData";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { getConditions } from "@/lib/cms/publicContent";
import { getFinalCtaSettings } from "@/lib/cms/publicSettings";
import { siteContent } from "@/data/site";
import { ItemDetailBody, toItemDetailView } from "@/components/detail/ItemDetailBody";
import { Button } from "@/components/ui/Button";
import { CTASection } from "@/components/home/CTASection";

export async function generateStaticParams() {
  const conditions = await getConditions();
  return conditions.map((condition) => ({ slug: condition.slug }));
}

// Every slug is known at build time (static export, no server) — any other
// slug is a 404 rather than an on-demand render.
export const dynamicParams = false;

async function findCondition(slug: string) {
  const conditions = await getConditions();
  return conditions.find((condition) => condition.slug === slug) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const condition = await findCondition(slug);
  if (!condition) return {};

  const title = condition.title[locale];
  const description = condition.description[locale];
  const path = `conditions/${slug}`;
  const canonical = absoluteUrl(localizedPath(locale, path));
  const image = condition.image.src.startsWith("http") ? condition.image.src : absoluteUrl(condition.image.src);

  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    openGraph: {
      type: "website",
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

export default async function ConditionDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;

  const [condition, cta] = await Promise.all([findCondition(slug), getFinalCtaSettings()]);
  if (!condition) notFound();

  const url = absoluteUrl(localizedPath(locale, `conditions/${slug}`));
  // Conditions have no standalone list page of their own — they're browsed
  // from the "What We Treat" section of /services — so the breadcrumb's
  // middle crumb leads back there, same as the content's actual home.
  const servicesUrl = absoluteUrl(localizedPath(locale, "services"));

  return (
    <>
      <JsonLd
        data={[
          medicalWebPageJsonLd({
            locale,
            url,
            name: condition.title[locale],
            description: condition.description[locale],
            aboutType: "MedicalCondition",
          }),
          breadcrumbListJsonLd([
            { name: HOME_BREADCRUMB_LABEL[locale], url: absoluteUrl(localizedPath(locale, "")) },
            { name: PAGE_BREADCRUMB_LABEL.services[locale], url: servicesUrl },
            { name: condition.title[locale], url },
          ]),
        ]}
      />

      <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs
            items={[
              { label: HOME_BREADCRUMB_LABEL[locale], href: `/${locale}` },
              { label: PAGE_BREADCRUMB_LABEL.services[locale], href: `/${locale}/services` },
              { label: condition.title[locale] },
            ]}
          />

          <ItemDetailBody item={toItemDetailView(condition, locale)} locale={locale} imagePriority />

          <div className="mt-10">
            <Button href={`/${locale}/services`} variant="secondary" withArrow>
              {siteContent.actions.exploreAllConditions[locale]}
            </Button>
          </div>
        </div>
      </section>

      <CTASection locale={locale} content={cta} />
    </>
  );
}
