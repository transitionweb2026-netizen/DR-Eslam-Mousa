"use client";

import { useId } from "react";
import { Modal } from "@/components/ui/Modal";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { siteContent } from "@/data/site";
import type { Locale } from "@/lib/i18n/config";
import type { Localized, MediaVideo } from "@/lib/types";
import { cn } from "@/lib/utils";

interface VideoModalProps {
  open: boolean;
  onClose: () => void;
  video: MediaVideo;
  title: Localized;
  locale: Locale;
  /** "video" = 16:9 landscape (default). "portrait" = 9:16, reels-style. */
  aspectRatio?: "video" | "portrait";
}

export function VideoModal({ open, onClose, video, title, locale, aspectRatio = "video" }: VideoModalProps) {
  const isPortrait = aspectRatio === "portrait";
  const titleId = useId();

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeLabel={siteContent.actions.close[locale]}
      labelledBy={titleId}
      className={isPortrait ? "max-w-sm" : "max-w-3xl"}
    >
      <div className={cn("w-full overflow-hidden rounded-t-3xl bg-black", isPortrait ? "aspect-[9/16]" : "aspect-video")}>
        {/* Mounted only while open, so closing stops playback at once. */}
        {open && (
          <VideoPlayer
            src={video.externalUrl || video.src}
            poster={video.poster.src}
            title={title[locale]}
            comingSoonLabel={siteContent.actions.videoComingSoon[locale]}
          />
        )}
      </div>
      <div className="p-6 sm:p-8">
        <h2 id={titleId} className="text-xl font-bold text-brand-ink">
          {title[locale]}
        </h2>
      </div>
    </Modal>
  );
}
