"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/icons/Icon";
import { EASE_PREMIUM } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  closeLabel: string;
  className?: string;
  /** id of the element that names the dialog (its title). */
  labelledBy?: string;
  /** Element to focus once the dialog closes; defaults to whatever was focused when it opened. */
  getReturnFocus?: () => HTMLElement | null;
  /** Called when a link inside the dialog is followed (the dialog should close without touching history). */
  onLinkNavigate?: () => void;
  /** Full-height sheet on small screens instead of a floating card. */
  sheetOnMobile?: boolean;
  children: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, video[controls], [tabindex]:not([tabindex="-1"])';

const subscribeNothing = () => () => {};

/**
 * Accessible dialog primitive shared by every item dialog and the Video
 * Modal — one liquid-glass overlay implementation, reused everywhere.
 * Focus moves into the dialog and is trapped there, Escape and the backdrop
 * close it, the page behind it doesn't scroll, and focus returns to the
 * element that opened it.
 */
export function Modal({
  open,
  onClose,
  closeLabel,
  className,
  labelledBy,
  getReturnFocus,
  onLinkNavigate,
  sheetOnMobile = false,
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const returnFocusRef = useRef(getReturnFocus);
  // Portals need document.body, which only exists after hydration.
  const isClient = useSyncExternalStore(subscribeNothing, () => true, () => false);

  useEffect(() => {
    onCloseRef.current = onClose;
    returnFocusRef.current = getReturnFocus;
  });

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = () =>
      Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (el) => el.getClientRects().length > 0
      );

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const items = focusables();
      if (items.length === 0) {
        event.preventDefault();
        panelRef.current.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onFocusIn = (event: FocusEvent) => {
      if (panelRef.current && event.target instanceof Node && !panelRef.current.contains(event.target)) {
        panelRef.current.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    panelRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      const target = returnFocusRef.current?.() ?? previouslyFocused;
      if (target?.isConnected) target.focus({ preventScroll: true });
    };
  }, [open]);

  const onPanelClick = (event: MouseEvent<HTMLDivElement>) => {
    const link = (event.target as HTMLElement).closest("a[href]");
    const href = link?.getAttribute("href") ?? "";
    if (link && !href.startsWith("#") && link.getAttribute("target") !== "_blank") onLinkNavigate?.();
  };

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className={cn(
            "fixed inset-0 z-[70] flex items-center justify-center",
            sheetOnMobile ? "p-0 sm:p-6" : "p-4 sm:p-6"
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/65 backdrop-blur-md"
            onClick={() => onCloseRef.current()}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            tabIndex={-1}
            onClickCapture={onPanelClick}
            className={cn(
              "glass-card-strong relative z-10 w-full overflow-y-auto overscroll-contain outline-none",
              sheetOnMobile ? "h-full max-h-full rounded-none sm:h-auto sm:max-h-[88vh] sm:rounded-3xl" : "max-h-[88vh] rounded-3xl",
              className
            )}
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.96 }}
            transition={{ duration: 0.4, ease: EASE_PREMIUM }}
          >
            {/* Zero-height sticky rail: the close button stays in reach while a tall dialog scrolls. */}
            <div className="sticky top-0 z-20 h-0">
              <button
                type="button"
                onClick={() => onCloseRef.current()}
                aria-label={closeLabel}
                className="glass-panel absolute end-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-ink transition-transform duration-300 hover:scale-105 active:scale-95"
              >
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
