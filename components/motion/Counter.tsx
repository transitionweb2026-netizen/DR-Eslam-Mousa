"use client";

import { animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { EASE_PREMIUM } from "@/lib/motion";

interface CounterProps {
  value: number;
  suffix?: string;
  duration?: number;
  locale?: string;
}

/**
 * Shows `value`, counting up from 0 when it scrolls into view. The server
 * HTML (what crawlers and no-JS visitors get) always carries the real number;
 * the count-up only runs for numbers that are still below the fold once the
 * page is interactive, so a visible number never jumps back to 0.
 */
export function Counter({ value, suffix = "", duration = 1.8, locale }: CounterProps) {
  const numberRef = useRef<HTMLSpanElement>(null);
  const formatted = value.toLocaleString(locale);

  useEffect(() => {
    const el = numberRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return;

    el.textContent = (0).toLocaleString(locale);
    let controls: ReturnType<typeof animate> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        controls = animate(0, value, {
          duration,
          ease: EASE_PREMIUM,
          onUpdate: (latest) => {
            el.textContent = Math.round(latest).toLocaleString(locale);
          },
        });
      },
      { rootMargin: "0px 0px -80px 0px" }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      controls?.stop();
      el.textContent = value.toLocaleString(locale);
    };
  }, [value, duration, locale]);

  return (
    <span>
      <span className="sr-only">
        {formatted}
        {suffix}
      </span>
      <span aria-hidden="true">
        <span ref={numberRef}>{formatted}</span>
        {suffix}
      </span>
    </span>
  );
}
