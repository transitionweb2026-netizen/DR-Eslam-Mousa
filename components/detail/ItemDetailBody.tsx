import Image from "next/image";
import { Icon, type IconName } from "@/components/icons/Icon";
import { IconBadge } from "@/components/ui/IconBadge";
import type { SpecialtyItem } from "@/data/specialties";
import type { ConditionItem } from "@/data/conditions";
import type { Locale } from "@/lib/i18n/config";

const benefitsLabel = { en: "Key Benefits", ar: "أبرز المزايا" } as const;

/** One service/condition in one locale — everything its detail view shows, and nothing else. */
export interface ItemDetailView {
  slug: string;
  icon: IconName;
  title: string;
  description: string;
  image: { src: string; alt: string };
  details: string[];
  benefits: string[];
}

export function toItemDetailView(item: SpecialtyItem | ConditionItem, locale: Locale): ItemDetailView {
  return {
    slug: item.slug,
    icon: item.icon,
    title: item.title[locale],
    description: item.description[locale],
    image: { src: item.image.src, alt: item.image.alt[locale] },
    details: item.details[locale],
    benefits: item.benefits[locale],
  };
}

/**
 * The detail content of a service or condition — rendered by its standalone
 * page (/services/[slug], /conditions/[slug]) and, unchanged, by the dialog
 * its card opens on the listing pages.
 */
export function ItemDetailBody({
  item,
  locale,
  headingLevel = "h1",
  titleId,
  imagePriority = false,
}: {
  item: ItemDetailView;
  locale: Locale;
  headingLevel?: "h1" | "h2";
  titleId?: string;
  imagePriority?: boolean;
}) {
  const Title = headingLevel;
  const SubHeading = headingLevel === "h1" ? "h2" : "h3";

  return (
    <>
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl">
        <Image
          src={item.image.src}
          alt={item.image.alt}
          fill
          priority={imagePriority}
          sizes="(min-width: 768px) 48rem, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
        <div className="absolute bottom-4 start-4">
          <IconBadge icon={item.icon} />
        </div>
      </div>

      <Title id={titleId} className="mt-8 text-3xl font-bold text-brand-ink sm:text-4xl lg:text-[2.75rem]">
        {item.title}
      </Title>
      <p className="mt-4 text-base leading-relaxed text-brand-muted sm:text-lg">{item.description}</p>

      <div className="mt-8 space-y-4 text-base leading-relaxed text-brand-ink-soft">
        {item.details.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      {item.benefits.length > 0 && (
        <div className="mt-10">
          <SubHeading className="text-xs font-bold uppercase tracking-wider text-brand-purple">{benefitsLabel[locale]}</SubHeading>
          <ul className="mt-4 space-y-3">
            {item.benefits.map((benefit, index) => (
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
    </>
  );
}
