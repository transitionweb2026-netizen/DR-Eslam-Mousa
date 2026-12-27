"use client";

import { createContext, useCallback, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";

/**
 * Cards (services, conditions, videos) open their detail in a dialog over the
 * current page while the address bar shows the item's own detail URL — the
 * same URL its standalone, crawlable page lives at. The URL is changed with
 * the native History API (`pushState`), which Next.js integrates into its
 * router, so Back/Forward close and reopen the dialog and a refresh or a
 * shared link loads the full standalone page.
 */

const STATE_KEY = "__itemModal";

interface ModalEntry {
  kind: string;
  slug: string;
  /** Pathname of the page the dialog was opened over. */
  base: string;
}

function safeDecode(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

function currentEntry(): ModalEntry | null {
  const state = window.history.state as Record<string, unknown> | null;
  const entry = state?.[STATE_KEY] as ModalEntry | undefined;
  return entry && typeof entry.slug === "string" ? entry : null;
}

// ---------------------------------------------------------------------------
// Page key aliases: while a listing page shows an item dialog, usePathname()
// reports the item's URL. PageTransition keys its subtree by pathname, so it
// asks here for the page that URL is really showing (the listing), keeping
// the listing — and the open dialog — mounted.
// ---------------------------------------------------------------------------

const aliases = new Map<string, string>();
const listeners = new Set<() => void>();
let aliasVersion = 0;

function notifyAliases() {
  aliasVersion++;
  listeners.forEach((listener) => listener());
}

function subscribeAliases(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePageKey(pathname: string): string {
  useSyncExternalStore(subscribeAliases, () => aliasVersion, () => 0);
  const decoded = safeDecode(pathname);
  return aliases.get(decoded) ?? decoded;
}

/** Only an unmodified primary click (or Enter) opens the dialog; everything else keeps native link behavior. */
export function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  const target = event.currentTarget.getAttribute("target");
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    (!target || target === "_self")
  );
}

/** kind -> opener, provided by each dialog provider and read by HistoryModalLink. */
export const HistoryModalContext = createContext<Record<string, (slug: string, origin: HTMLElement) => void>>({});

/**
 * State + history wiring for one kind of item dialog.
 * `paths` maps each item slug to its canonical detail path (e.g. "/en/services/knee-surgery").
 */
export function useHistoryModal(kind: string, paths: Record<string, string>) {
  const [slug, setSlug] = useState<string | null>(null);
  // The last item shown, kept while the dialog animates out.
  const [lastSlug, setLastSlug] = useState<string | null>(null);
  const openRef = useRef<string | null>(null);
  const pushedRef = useRef(false);
  const originRef = useRef<HTMLElement | null>(null);

  const show = useCallback((next: string | null) => {
    openRef.current = next;
    setSlug(next);
    if (next) setLastSlug(next);
  }, []);

  /** The current history entry, if it is one of this dialog's item URLs. */
  const ownEntry = useCallback((): ModalEntry | null => {
    const entry = currentEntry();
    if (!entry || entry.kind !== kind || !(entry.slug in paths)) return null;
    return safeDecode(window.location.pathname) === safeDecode(paths[entry.slug]) ? entry : null;
  }, [kind, paths]);

  // Register every item URL as an alias of this page (see usePageKey).
  useEffect(() => {
    const base = safeDecode(ownEntry()?.base ?? window.location.pathname);
    const keys = Object.values(paths).map(safeDecode);
    keys.forEach((key) => aliases.set(key, base));
    notifyAliases();
    return () => {
      keys.forEach((key) => {
        if (aliases.get(key) === base) aliases.delete(key);
      });
      notifyAliases();
    };
  }, [paths, ownEntry]);

  // Back closes the dialog, Forward reopens it; arriving (or returning) on one
  // of our entries — e.g. Back from a page opened from inside the dialog —
  // reopens it too.
  useEffect(() => {
    const sync = () => {
      const entry = ownEntry();
      if (entry) {
        pushedRef.current = true;
        originRef.current = document.querySelector<HTMLElement>(
          `a[data-modal-kind="${kind}"][data-modal-slug="${CSS.escape(entry.slug)}"]`
        );
        if (openRef.current !== entry.slug) show(entry.slug);
      } else if (openRef.current) {
        pushedRef.current = false;
        show(null);
      }
    };
    const frame = window.requestAnimationFrame(sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("popstate", sync);
    };
  }, [ownEntry, kind, show]);

  const open = useCallback(
    (next: string, origin: HTMLElement) => {
      const path = paths[next];
      if (!path) return;
      originRef.current = origin;
      const base = window.location.pathname;
      aliases.set(safeDecode(path), safeDecode(base));
      notifyAliases();
      window.history.pushState({ [STATE_KEY]: { kind, slug: next, base } satisfies ModalEntry }, "", path);
      pushedRef.current = true;
      show(next);
    },
    [kind, paths, show]
  );

  /** Close button / Escape / backdrop. */
  const close = useCallback(() => {
    if (!openRef.current) return;
    if (pushedRef.current && ownEntry()) {
      // popstate (above) finishes closing once the previous URL is back.
      window.history.back();
      return;
    }
    const base = currentEntry()?.base ?? window.location.pathname.replace(/\/[^/]+$/, "");
    pushedRef.current = false;
    show(null);
    window.history.replaceState(null, "", base);
  }, [ownEntry, show]);

  /** A link inside the dialog was followed: close without touching history. */
  const dismiss = useCallback(() => {
    pushedRef.current = false;
    show(null);
  }, [show]);

  const getReturnFocus = useCallback(() => originRef.current, []);

  return { slug, lastSlug, open, close, dismiss, getReturnFocus };
}
