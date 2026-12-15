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
import { getServices } from "@/lib/cms/publicContent";
import { getFinalCtaSettings } from "@/lib/cms/publicSettings";
import { siteContent } from "@/data/site";
import { Icon } from "@/components/icons/Icon";
import { IconBadge } from "@/components/ui/IconBadge";
import { Button } from "@/components/ui/Button";
import { CTASection } from "@/components/home/CTASection";

const benefitsLabel = { en: "Key Benefits", ar: "أبرز المزايا" } as const;

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((service) => ({ slug: service.slug }));
}

// Every slug is known at build time (static export, no server) — any other
// slug is a 404 rather than an on-demand render.
export const dynamicParams = false;

async function findService(slug: string) {
  const services = await getServices();
  return services.find((service) => service.slug === slug) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const service = await findService(slug);
  if (!service) return {};

  const title = service.title[locale];
  const description = service.description[locale];
  const path = `services/${slug}`;
  const canonical = absoluteUrl(localizedPath(locale, path));
  const image = service.image.src.startsWith("http") ? service.image.src : absoluteUrl(service.image.src);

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

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;

  const [service, cta] = await Promise.all([findService(slug), getFinalCtaSettings()]);
  if (!service) notFound();

  const url = absoluteUrl(localizedPath(locale, `services/${slug}`));
  const servicesUrl = absoluteUrl(localizedPath(locale, "services"));

  return (
    <>
      <JsonLd
        data={[
          medicalWebPageJsonLd({
            locale,
            url,
            name: service.title[locale],
            description: service.description[locale],
            aboutType: "MedicalProcedure",
          }),
          breadcrumbListJsonLd([
            { name: HOME_BREADCRUMB_LABEL[locale], url: absoluteUrl(localizedPath(locale, "")) },
            { name: PAGE_BREADCRUMB_LABEL.services[locale], url: servicesUrl },
            { name: service.title[locale], url },
          ]),
        ]}
      />

      <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs
            items={[
              { label: HOME_BREADCRUMB_LABEL[locale], href: `/${locale}` },
              { label: PAGE_BREADCRUMB_LABEL.services[locale], href: `/${locale}/services` },
              { label: service.title[locale] },
            ]}
          />

          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl">
            <Image
              src={service.image.src}
              alt={service.image.alt[locale]}
              fill
              priority
              sizes="(min-width: 768px) 48rem, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
            <div className="absolute bottom-4 start-4">
              <IconBadge icon={service.icon} />
            </div>
          </div>

          <h1 className="mt-8 text-3xl font-bold text-brand-ink sm:text-4xl lg:text-[2.75rem]">{service.title[locale]}</h1>
          <p className="mt-4 text-base leading-relaxed text-brand-muted sm:text-lg">{service.description[locale]}</p>

          <div className="mt-8 space-y-4 text-base leading-relaxed text-brand-ink-soft">
            {service.details[locale].map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {service.benefits[locale].length > 0 && (
            <div className="mt-10">
              <h2 className="text-xs font-bold uppercase tracking-wider text-brand-purple">{benefitsLabel[locale]}</h2>
              <ul className="mt-4 space-y-3">
                {service.benefits[locale].map((benefit, index) => (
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
              {siteContent.actions.viewAllServices[locale]}
            </Button>
          </div>
        </div>
      </section>

      <CTASection locale={locale} content={cta} />
    </>
  );
}
