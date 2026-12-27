"use client";

import { useContext, useId, useMemo, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { HistoryModalContext, useHistoryModal } from "@/lib/historyModal";
import { siteContent } from "@/data/site";
import type { Locale } from "@/lib/i18n/config";

export interface VideoLightboxItem {
  slug: string;
  title: string;
  src: string;
  poster: string;
}

/**
 * Wraps a grid of video cards: a plain click plays the video in a lightbox
 * right where it is, at the video's own /videos/[slug] URL (see
 * lib/historyModal.ts). The player exists only while the lightbox is open.
 */
export function VideoLightboxProvider({
  locale,
  items,
  children,
}: {
  locale: Locale;
  items: VideoLightboxItem[];
  children: ReactNode;
}) {
  const paths = useMemo(() => Object.fromEntries(items.map((item) => [item.slug, `/${locale}/videos/${item.slug}`])), [items, locale]);
  const { slug, lastSlug, open, close, dismiss, getReturnFocus } = useHistoryModal("videos", paths);
  const parent = useContext(HistoryModalContext);
  const openers = useMemo(() => ({ ...parent, videos: open }), [parent, open]);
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
        className="max-w-sm"
      >
        {item && (
          <>
            <div className="aspect-[9/16] max-h-[70vh] w-full overflow-hidden rounded-t-3xl bg-black">
              {slug !== null && (
                <VideoPlayer
                  src={item.src}
                  poster={item.poster}
                  title={item.title}
                  comingSoonLabel={siteContent.actions.videoComingSoon[locale]}
                />
              )}
            </div>
            <div className="p-5 sm:p-6">
              <h2 id={titleId} className="text-lg font-bold text-brand-ink">
                {item.title}
              </h2>
            </div>
          </>
        )}
      </Modal>
    </HistoryModalContext.Provider>
  );
}
