"use client";

import { useState } from "react";

export function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return { copied, copy };
}

export function CopyButton({ value, label = "Copy", className = "" }: { value: string; label?: string; className?: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(value)}
      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-ink shadow-sm transition hover:border-brand-200 hover:text-brand-700 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
        {copied ? <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" /> : (<><rect x="8.5" y="8.5" width="11" height="11" rx="2.5" /><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" /></>)}
      </svg>
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </button>
  );
}

/** A key shown in monospace with a copy button; secret values can be masked. */
export function KeyField({ label, value, masked, note }: { label: string; value: string; masked?: string; note?: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm font-medium text-ink">{label}</span>
        {note && <span className="text-xs text-muted">{note}</span>}
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-line bg-canvas py-1.5 pl-3.5 pr-1.5">
        <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink">{masked ?? value}</code>
        {!masked && <CopyButton value={value} />}
      </div>
    </div>
  );
}
