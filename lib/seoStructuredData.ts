import { localeTag, type Locale } from "@/lib/i18n/config";
import type { Localized } from "@/lib/types";
import { SITE_URL, absoluteUrl, localizedPath, type JsonLdObject } from "@/lib/seo";
import type { ContactLocation, SocialLink } from "@/data/contact";

interface SiteEntityInput {
  locale: Locale;
  brandName: Localized;
  credentials: Localized;
  phoneHref: string;
  email: string;
  locations: ContactLocation[];
  socialLinks: SocialLink[];
  imageUrl: string;
}

const PROFILE_KEYS = new Set<SocialLink["key"]>(["facebook", "instagram", "youtube"]);

function clinicAddress(location: ContactLocation, locale: Locale): JsonLdObject {
  return { "@type": "PostalAddress", streetAddress: location.address[locale], addressCountry: "EG" };
}

/**
 * Site-wide entities, emitted once per locale from the root layout: the
 * physician (name, specialty, real contact details, real clinic addresses)
 * and the website. Only facts present in the CMS/site content go in — no
 * ratings, credentials or hours beyond what's actually published. Booking
 * times are deliberately NOT emitted as openingHours.
 */
export function siteEntityJsonLd(input: SiteEntityInput): JsonLdObject[] {
  const physicianId = `${SITE_URL}/#physician`;
  const websiteId = `${SITE_URL}/#website`;
  const sameAs = input.socialLinks.filter((link) => PROFILE_KEYS.has(link.key) && link.href.startsWith("https://")).map((link) => link.href);

  const physician: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": physicianId,
    name: input.brandName[input.locale],
    jobTitle: input.credentials[input.locale],
    medicalSpecialty: "Orthopedic",
    url: absoluteUrl(localizedPath(input.locale, "")),
    image: input.imageUrl,
    telephone: input.phoneHref.replace(/^tel:/, ""),
    email: input.email,
    sameAs,
    // The first clinic is also the physician's own address, which Google
    // requires to read the entity as a local business.
    address: input.locations[0] ? clinicAddress(input.locations[0], input.locale) : undefined,
    location: input.locations.map((location) => ({
      "@type": "MedicalClinic",
      name: location.name[input.locale],
      address: clinicAddress(location, input.locale),
    })),
  };

  const website: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    url: `${SITE_URL}/`,
    // Google shows one site name per domain, so both languages declare the
    // same primary name, with the Arabic name as an alternate.
    name: input.brandName.en,
    alternateName: input.brandName.ar,
    inLanguage: localeTag[input.locale],
    publisher: { "@id": physicianId },
  };

  return [physician, website];
}

/**
 * MedicalWebPage JSON-LD for a single Service or Condition detail page
 * (/services/[slug], /conditions/[slug]) — built entirely from that item's
 * own existing CMS fields (title/description), never new copy. `aboutType`
 * picks the schema.org entity the page is about: a surgical specialty is a
 * MedicalProcedure, a patient-facing symptom/condition is a MedicalCondition.
 */
export function medicalWebPageJsonLd(input: {
  locale: Locale;
  url: string;
  name: string;
  description: string;
  aboutType: "MedicalProcedure" | "MedicalCondition";
}): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    url: input.url,
    name: input.name,
    description: input.description,
    inLanguage: localeTag[input.locale],
    about: { "@type": input.aboutType, name: input.name, description: input.description },
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };
}

/**
 * Article JSON-LD for an /articles/[slug] detail page — every value comes
 * straight from the existing `articles` CMS row (title, excerpt, image,
 * category, publish date); nothing here is invented copy.
 */
export function articleJsonLd(input: {
  locale: Locale;
  url: string;
  headline: string;
  description: string;
  imageUrl: string;
  datePublished: string;
  section: string;
  authorName: string;
}): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    url: input.url,
    headline: input.headline,
    description: input.description,
    image: input.imageUrl,
    datePublished: input.datePublished,
    articleSection: input.section || undefined,
    inLanguage: localeTag[input.locale],
    author: { "@type": "Person", name: input.authorName },
    publisher: { "@id": `${SITE_URL}/#physician` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };
}

/**
 * Parses the site's existing "mm:ss" / "h:mm:ss" Duration Label (e.g.
 * "06:12") into an ISO 8601 duration (e.g. "PT6M12S") for VideoObject JSON-LD.
 * Returns null for anything that doesn't match rather than guessing.
 */
export function parseDurationLabelToIso8601(label: string): string | null {
  const match = /^(?:(\d+):)?(\d{1,2}):(\d{2})$/.exec(label.trim());
  if (!match) return null;
  const hours = match[1] ? Number(match[1]) : 0;
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  if ([hours, minutes, seconds].some((n) => Number.isNaN(n))) return null;
  const h = hours > 0 ? `${hours}H` : "";
  const m = minutes > 0 ? `${minutes}M` : "";
  const s = `${seconds}S`;
  return `PT${h}${m}${s}`;
}

/**
 * VideoObject JSON-LD for a /videos/[slug] detail page — the server-rendered
 * counterpart to the video player itself (see that route), built only from
 * the existing `videos` CMS row's own fields.
 */
export function videoObjectJsonLd(input: {
  locale: Locale;
  url: string;
  name: string;
  description: string;
  thumbnailUrl: string;
  uploadDate: string | null;
  durationLabel: string;
  contentUrl: string | null;
  embedUrl: string | null;
}): JsonLdObject {
  const duration = parseDurationLabelToIso8601(input.durationLabel);
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    url: input.url,
    name: input.name,
    description: input.description,
    thumbnailUrl: input.thumbnailUrl,
    inLanguage: localeTag[input.locale],
    uploadDate: input.uploadDate ?? undefined,
    duration: duration ?? undefined,
    contentUrl: input.contentUrl ?? undefined,
    embedUrl: input.embedUrl ?? undefined,
    publisher: { "@id": `${SITE_URL}/#physician` },
  };
}
