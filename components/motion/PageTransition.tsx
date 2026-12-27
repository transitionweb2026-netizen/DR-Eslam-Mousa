"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { EASE_PREMIUM } from "@/lib/motion";
import { usePageKey } from "@/lib/historyModal";

/**
 * Fades/slides each new route in — including on a language switch. An item
 * dialog changing the URL (lib/historyModal.ts) is not a new route: the page
 * behind it keeps its key, so it (and the dialog) stay mounted.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pageKey = usePageKey(usePathname());

  return (
    <motion.div
      key={pageKey}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_PREMIUM }}
    >
      {children}
    </motion.div>
  );
}
