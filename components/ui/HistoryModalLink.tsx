"use client";

import Link from "next/link";
import { useContext, type ReactNode } from "react";
import { HistoryModalContext, isPlainLeftClick } from "@/lib/historyModal";

/**
 * A real link to an item's detail page (crawlers, new-tab and modified clicks
 * keep working) that, on a plain click, opens the item in its dialog instead
 * when a matching provider wraps it.
 */
export function HistoryModalLink({
  kind,
  slug,
  href,
  className,
  ariaLabel,
  children,
}: {
  kind: string;
  slug: string;
  href: string;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  const openItem = useContext(HistoryModalContext)[kind];

  return (
    <Link
      href={href}
      className={className}
      aria-label={ariaLabel}
      data-modal-kind={kind}
      data-modal-slug={slug}
      onClick={(event) => {
        if (!openItem || !isPlainLeftClick(event)) return;
        event.preventDefault();
        openItem(slug, event.currentTarget);
      }}
    >
      {children}
    </Link>
  );
}
