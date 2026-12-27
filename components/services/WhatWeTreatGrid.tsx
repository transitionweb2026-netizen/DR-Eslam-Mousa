import type { ConditionItem } from "@/data/conditions";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { ConditionCard } from "@/components/home/ConditionCard";
import type { Locale } from "@/lib/i18n/config";
import { ItemDetailModalProvider } from "@/components/detail/ItemDetailModalProvider";
import { toItemDetailView } from "@/components/detail/ItemDetailBody";

/**
 * Every condition as a grid of cards. Each card is a real link to its own
 * /conditions/[slug] page; a plain click opens the same detail in a dialog at that
 * URL instead (see ItemDetailModalProvider).
 */
export function WhatWeTreatGrid({ locale, conditions }: { locale: Locale; conditions: ConditionItem[] }) {
  return (
    <ItemDetailModalProvider kind="conditions" locale={locale} items={conditions.map((item) => toItemDetailView(item, locale))}>
    <Stagger className="mt-12 flex flex-wrap justify-center gap-6">
      {conditions.map((condition) => (
        <StaggerItem key={condition.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
          <ConditionCard condition={condition} locale={locale} />
        </StaggerItem>
      ))}
    </Stagger>
    </ItemDetailModalProvider>
  );
}
