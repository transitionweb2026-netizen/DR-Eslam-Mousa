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
import { getServices } from "@/lib/cms/publicContent";
import { getFinalCtaSettings } from "@/lib/cms/publicSettings";
import { siteContent } from "@/data/site";
import { ItemDetailBody, toItemDetailView } from "@/components/detail/ItemDetailBody";
import { Button } from "@/components/ui/Button";
import { CTASection } from "@/components/home/CTASection";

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
  const { locale: rawLocale, slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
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
  const { locale: rawLocale, slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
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

          <ItemDetailBody item={toItemDetailView(service, locale)} locale={locale} imagePriority />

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
