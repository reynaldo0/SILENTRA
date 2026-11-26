"use client";

import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
}: ModalProps) {
  const CloseIcon = AppIcons.close;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={onClose}
            className="fixed inset-0 bg-[#141C2B]/55"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="relative z-10 w-full max-w-md rounded-none border border-[var(--hairline-strong)] bg-[var(--paper)] p-6 text-[var(--ink)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--hairline)] pb-4">
              <div>
                <h2
                  id="modal-title"
                  className="font-serif text-xl font-medium tracking-[-0.02em] text-[var(--ink)]"
                >
                  {title}
                </h2>
                {description && (
                  <p className="mt-1.5 font-mono text-[11px] leading-[1.7] tracking-[0.04em] text-[var(--ink-secondary)]">
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none border border-[var(--hairline)] text-[var(--ink-secondary)] hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)] cursor-pointer"
              >
                <CloseIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
              </button>
            </div>

            <div className="mt-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
