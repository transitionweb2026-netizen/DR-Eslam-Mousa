import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/components/icons/Icon";
import { GlassCard } from "@/components/ui/GlassCard";
import { siteContent } from "@/data/site";
import type { VideoItem } from "@/data/videos";
import type { Locale } from "@/lib/i18n/config";

/**
 * Links to the video's own /videos/[slug] detail page (see that route for
 * the server-rendered player and VideoObject JSON-LD) instead of opening
 * the click-to-play Video Modal, which left the player unreachable by
 * direct link or by a crawler. Visually identical to the old thumbnail
 * (components/ui/VideoThumbnail.tsx, still used by the Doctor Introduction
 * showcase video, which isn't part of this per-item-page collection).
 */
export function VideoCard({ video, locale }: { video: VideoItem; locale: Locale }) {
  return (
    <GlassCard className="glass-tint-blue flex h-full flex-col overflow-hidden p-3 sm:p-4">
      <Link
        href={`/${locale}/videos/${video.slug}`}
        aria-label={`${siteContent.actions.play[locale]}: ${video.title[locale]}`}
        className="group relative block aspect-[9/16] w-full overflow-hidden rounded-3xl"
      >
        <Image
          src={video.thumbnail.src}
          alt={video.thumbnail.alt[locale]}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="glass-card-strong flex h-16 w-16 items-center justify-center rounded-full text-brand-purple-glow shadow-glass-lg transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 sm:h-20 sm:w-20">
            <Icon name="play" className="h-6 w-6 translate-x-0.5 sm:h-7 sm:w-7" />
          </span>
        </span>
        {video.duration && (
          <span className="absolute bottom-3 end-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            {video.duration}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-3 pt-4 sm:p-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-blue">
          {video.category[locale]}
        </span>
        <h3 className="mt-2 text-lg font-bold text-brand-ink">{video.title[locale]}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-muted">{video.description[locale]}</p>
      </div>
    </GlassCard>
  );
}
