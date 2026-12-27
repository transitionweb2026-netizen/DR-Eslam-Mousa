"use client";

import { Icon } from "@/components/icons/Icon";

/** YouTube watch/short/embed/youtu.be URL -> privacy-enhanced autoplaying embed URL, or null. */
export function youTubeEmbedUrl(url: string): string | null {
  const match = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(url);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}?autoplay=1&rel=0` : null;
}

/**
 * The player a dialog mounts on open (and unmounts on close, which stops
 * playback): a YouTube embed for YouTube URLs, the site's own HTML5 player
 * for uploaded video files.
 */
export function VideoPlayer({
  src,
  poster,
  title,
  comingSoonLabel,
}: {
  src: string;
  poster?: string;
  title: string;
  comingSoonLabel: string;
}) {
  const embed = src ? youTubeEmbedUrl(src) : null;

  if (embed) {
    return (
      <iframe
        src={embed}
        title={title}
        className="h-full w-full"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  }

  if (src) {
    return (
      <video key={src} src={src} controls autoPlay playsInline poster={poster} className="h-full w-full bg-black object-contain">
        <track kind="captions" />
      </video>
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-brand p-8 text-center text-white">
      <Icon name="play" className="h-10 w-10 opacity-90" />
      <p className="max-w-sm text-sm font-medium">{comingSoonLabel}</p>
    </div>
  );
}
