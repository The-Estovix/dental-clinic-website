"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { CmsState } from "@/lib/cms/types";

const TOAST_MS = 5000;

/**
 * Result of the last save: an error is announced at once next to the form, a success shows as a
 * toast that politely announces itself and goes away after a few seconds.
 */
export function FormMessages({ state }: { state: CmsState }) {
  const [dismissed, setDismissed] = useState<CmsState | null>(null);
  const showToast = Boolean(state.ok && state.message) && dismissed !== state;

  useEffect(() => {
    if (!state.ok || !state.message) return;
    const timer = setTimeout(() => setDismissed(state), TOAST_MS);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <AnimatePresence>
        {showToast && (
          <motion.p
            role="status"
            aria-label="Save confirmation"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed right-4 bottom-20 z-50 flex items-center gap-2 rounded-control bg-navy px-4 py-3 text-sm font-medium text-cloud shadow-lift"
          >
            <CheckCircle2 aria-hidden="true" className="size-5" />
            {state.message}
          </motion.p>
        )}
      </AnimatePresence>
    </>
  );
}
