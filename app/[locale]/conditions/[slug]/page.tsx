import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { isLocale, locales, localeTag, type Locale } from "@/lib/i18n/config";
import {
  absoluteUrl,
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
import { Icon } from "@/components/icons/Icon";
import { IconBadge } from "@/components/ui/IconBadge";
import { Button } from "@/components/ui/Button";
import { CTASection } from "@/components/home/CTASection";

const benefitsLabel = { en: "Key Benefits", ar: "أبرز المزايا" } as const;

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
  const { locale: rawLocale, slug } = await params;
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
  const { locale: rawLocale, slug } = await params;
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

          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl">
            <Image
              src={condition.image.src}
              alt={condition.image.alt[locale]}
              fill
              priority
              sizes="(min-width: 768px) 48rem, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
            <div className="absolute bottom-4 start-4">
              <IconBadge icon={condition.icon} />
            </div>
          </div>

          <h1 className="mt-8 text-3xl font-bold text-brand-ink sm:text-4xl lg:text-[2.75rem]">{condition.title[locale]}</h1>
          <p className="mt-4 text-base leading-relaxed text-brand-muted sm:text-lg">{condition.description[locale]}</p>

          <div className="mt-8 space-y-4 text-base leading-relaxed text-brand-ink-soft">
            {condition.details[locale].map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {condition.benefits[locale].length > 0 && (
            <div className="mt-10">
              <h2 className="text-xs font-bold uppercase tracking-wider text-brand-purple">{benefitsLabel[locale]}</h2>
              <ul className="mt-4 space-y-3">
                {condition.benefits[locale].map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3 text-sm leading-relaxed text-brand-ink-soft">
                    <span className="chip-blue mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full">
                      <Icon name="check" className="h-3 w-3" />
                    </span>
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
          )}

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
