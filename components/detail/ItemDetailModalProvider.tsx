"use client";

import { useContext, useId, useMemo, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import { ItemDetailBody, type ItemDetailView } from "@/components/detail/ItemDetailBody";
import { HistoryModalContext, useHistoryModal } from "@/lib/historyModal";
import { siteContent } from "@/data/site";
import type { Locale } from "@/lib/i18n/config";

/**
 * Wraps a grid of service or condition cards: a plain click on a card opens
 * its detail in a dialog at the item's own URL (see lib/historyModal.ts).
 */
export function ItemDetailModalProvider({
  kind,
  locale,
  items,
  children,
}: {
  kind: "services" | "conditions";
  locale: Locale;
  items: ItemDetailView[];
  children: ReactNode;
}) {
  const paths = useMemo(
    () => Object.fromEntries(items.map((item) => [item.slug, `/${locale}/${kind}/${item.slug}`])),
    [items, locale, kind]
  );
  const { slug, lastSlug, open, close, dismiss, getReturnFocus } = useHistoryModal(kind, paths);
  const parent = useContext(HistoryModalContext);
  const openers = useMemo(() => ({ ...parent, [kind]: open }), [parent, kind, open]);
  const titleId = useId();
  const item = items.find((candidate) => candidate.slug === lastSlug);

  return (
    <HistoryModalContext.Provider value={openers}>
      {children}
      <Modal
        open={slug !== null && item !== undefined}
        onClose={close}
        closeLabel={siteContent.actions.close[locale]}
        labelledBy={titleId}
        getReturnFocus={getReturnFocus}
        onLinkNavigate={dismiss}
        sheetOnMobile
        className="max-w-3xl"
      >
        {item && (
          <div className="p-4 pt-16 sm:p-8 sm:pt-16">
            <ItemDetailBody item={item} locale={locale} headingLevel="h2" titleId={titleId} />
          </div>
        )}
      </Modal>
    </HistoryModalContext.Provider>
  );
}
