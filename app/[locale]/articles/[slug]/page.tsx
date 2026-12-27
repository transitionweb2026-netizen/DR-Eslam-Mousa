import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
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
import { articleJsonLd } from "@/lib/seoStructuredData";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { getArticles } from "@/lib/cms/publicContent";
import { getFinalCtaSettings } from "@/lib/cms/publicSettings";
import { siteContent } from "@/data/site";
import { Button } from "@/components/ui/Button";
import { CTASection } from "@/components/home/CTASection";

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

// Every slug is known at build time (static export, no server) — any other
// slug is a 404 rather than an on-demand render.
export const dynamicParams = false;

async function findArticle(slug: string) {
  const articles = await getArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const article = await findArticle(slug);
  if (!article) return {};

  const title = article.title[locale];
  const description = article.excerpt[locale];
  const path = `articles/${slug}`;
  const canonical = absoluteUrl(localizedPath(locale, path));
  const image = article.image.src.startsWith("http") ? article.image.src : absoluteUrl(article.image.src);

  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    openGraph: {
      type: "article",
      url: canonical,
      siteName: "Dr. Islam Mousa",
      title,
      description,
      locale: localeTag[locale],
      alternateLocale: locales.filter((loc) => loc !== locale).map((loc) => localeTag[loc]),
      publishedTime: article.date,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;

  const [article, cta] = await Promise.all([findArticle(slug), getFinalCtaSettings()]);
  if (!article) notFound();

  const url = absoluteUrl(localizedPath(locale, `articles/${slug}`));
  const articlesUrl = absoluteUrl(localizedPath(locale, "articles"));
  const image = article.image.src.startsWith("http") ? article.image.src : absoluteUrl(article.image.src);

  return (
    <>
      <JsonLd
        data={[
          articleJsonLd({
            locale,
            url,
            headline: article.title[locale],
            description: article.excerpt[locale],
            imageUrl: image,
            datePublished: article.date,
            section: article.category[locale],
            authorName: siteContent.brand.nameLocalized[locale],
          }),
          breadcrumbListJsonLd([
            { name: HOME_BREADCRUMB_LABEL[locale], url: absoluteUrl(localizedPath(locale, "")) },
            { name: PAGE_BREADCRUMB_LABEL.articles[locale], url: articlesUrl },
            { name: article.title[locale], url },
          ]),
        ]}
      />

      <article className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs
            items={[
              { label: HOME_BREADCRUMB_LABEL[locale], href: `/${locale}` },
              { label: PAGE_BREADCRUMB_LABEL.articles[locale], href: `/${locale}/articles` },
              { label: article.title[locale] },
            ]}
          />

          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl">
            <Image
              src={article.image.src}
              alt={article.image.alt[locale]}
              fill
              priority
              sizes="(min-width: 768px) 48rem, 100vw"
              className="object-cover"
            />
            <span className="chip-purple absolute start-4 top-4 rounded-full px-3 py-1 text-xs font-semibold">
              {article.category[locale]}
            </span>
          </div>

          <h1 className="mt-8 text-3xl font-bold text-brand-ink sm:text-4xl lg:text-[2.75rem]">{article.title[locale]}</h1>
          <p className="mt-3 text-sm font-medium text-brand-muted">
            {article.readTimeMinutes} {siteContent.actions.minRead[locale]}
          </p>
          <p className="mt-4 text-base leading-relaxed text-brand-muted sm:text-lg">{article.excerpt[locale]}</p>

          <div className="mt-8 space-y-4 text-base leading-relaxed text-brand-ink-soft">
            {article.content[locale].map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10">
            <Button href={`/${locale}/articles`} variant="secondary" withArrow>
              {siteContent.actions.viewAllArticles[locale]}
            </Button>
          </div>
        </div>
      </article>

      <CTASection locale={locale} content={cta} />
    </>
  );
}
