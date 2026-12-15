import type { ConditionItem } from "@/data/conditions";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { ConditionCard } from "@/components/home/ConditionCard";
import type { Locale } from "@/lib/i18n/config";

/**
 * Every condition as a grid of cards, each linking to its own real
 * /conditions/[slug] detail page (see that route for the full content,
 * metadata and JSON-LD) — previously these opened a shared client-only
 * modal instead of navigating, which left the detail content unreachable
 * by direct link or by a crawler.
 */
export function WhatWeTreatGrid({ locale, conditions }: { locale: Locale; conditions: ConditionItem[] }) {
  return (
    <Stagger className="mt-12 flex flex-wrap justify-center gap-6">
      {conditions.map((condition) => (
        <StaggerItem key={condition.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
          <ConditionCard condition={condition} locale={locale} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}
