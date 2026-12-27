import type { SpecialtyItem } from "@/data/specialties";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { ServiceCard } from "@/components/home/ServiceCard";
import type { Locale } from "@/lib/i18n/config";
import { ItemDetailModalProvider } from "@/components/detail/ItemDetailModalProvider";
import { toItemDetailView } from "@/components/detail/ItemDetailBody";

/**
 * Every specialty as a grid of cards. Each card is a real link to its own
 * /services/[slug] page; a plain click opens the same detail in a dialog at that
 * URL instead (see ItemDetailModalProvider).
 */
export function AllServicesGrid({ locale, specialties }: { locale: Locale; specialties: SpecialtyItem[] }) {
  return (
    <ItemDetailModalProvider kind="services" locale={locale} items={specialties.map((item) => toItemDetailView(item, locale))}>
    <Stagger className="mt-12 flex flex-wrap justify-center gap-6">
      {specialties.map((specialty) => (
        <StaggerItem key={specialty.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
          <ServiceCard specialty={specialty} locale={locale} />
        </StaggerItem>
      ))}
    </Stagger>
    </ItemDetailModalProvider>
  );
}
