import Link from "next/link";
import { Icon } from "@/components/icons/Icon";

export interface BreadcrumbEntry {
  label: string;
  /** Omitted for the current page — rendered as plain text instead of a link. */
  href?: string;
}

/**
 * Visible breadcrumb trail for the per-item detail pages (/services/[slug],
 * /conditions/[slug], /articles/[slug], /videos/[slug]) — mirrors whatever
 * trail is also emitted as BreadcrumbList JSON-LD on the same page, built
 * from the same labels (existing page labels + the item's own real title).
 */
export function Breadcrumbs({ items }: { items: BreadcrumbEntry[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-brand-muted">
      {items.map((item, index) => (
        <span key={index} className="flex items-center gap-2">
          {index > 0 && <Icon name="arrow" className="h-3 w-3 rtl:rotate-180" />}
          {item.href ? (
            <Link href={item.href} className="hover:text-brand-blue">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="text-brand-ink">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
