"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function Modal({
  open, onClose, title, description, children, dismissable = true, size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  /** Off for dialogs that must be acknowledged, like a key shown once. */
  dismissable?: boolean;
  size?: "md" | "lg";
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // showModal() focuses the first focusable element, which is the close
      // button. Put the cursor where the person will type instead.
      d.querySelector<HTMLElement>("input:not([type=checkbox]), textarea, select")?.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissable) onClose();
      }}
      onClick={(e) => {
        if (dismissable && e.target === ref.current) onClose();
      }}
      className={`m-auto w-[calc(100%-2rem)] ${size === "lg" ? "max-w-2xl" : "max-w-md"} rounded-2xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-brand-950/40 backdrop:backdrop-blur-[2px]`}
    >
      {open && (
        <div className="animate-fade-up p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">{title}</h2>
              {description && <p className="mt-1 text-sm text-muted">{description}</p>}
            </div>
            {dismissable && (
              <button onClick={onClose} aria-label="Close" className="-m-1 rounded-lg p-1 text-muted hover:bg-canvas hover:text-ink">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            )}
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
