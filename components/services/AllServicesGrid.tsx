import type { SpecialtyItem } from "@/data/specialties";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { ServiceCard } from "@/components/home/ServiceCard";
import type { Locale } from "@/lib/i18n/config";

/**
 * Every specialty as a grid of cards, each linking to its own real
 * /services/[slug] detail page (see that route for the full content,
 * metadata and JSON-LD) — previously these opened a shared client-only
 * modal instead of navigating, which left the detail content unreachable
 * by direct link or by a crawler.
 */
export function AllServicesGrid({ locale, specialties }: { locale: Locale; specialties: SpecialtyItem[] }) {
  return (
    <Stagger className="mt-12 flex flex-wrap justify-center gap-6">
      {specialties.map((specialty) => (
        <StaggerItem key={specialty.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
          <ServiceCard specialty={specialty} locale={locale} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}
