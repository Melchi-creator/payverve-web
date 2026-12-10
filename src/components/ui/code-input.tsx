"use client";

import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from "react";

/** Boxed digit entry for email codes and transaction pins. */
export function CodeInput({
  length, value, onChange, secret = false, autoFocus = false, label, invalid = false,
}: {
  length: number;
  value: string;
  onChange: (v: string) => void;
  secret?: boolean;
  autoFocus?: boolean;
  label: string;
  invalid?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  // Keystrokes can arrive faster than React re-renders (fast typists, OTP
  // autofill), so edits build on this ref rather than on the last render.
  const current = useRef(value);
  useEffect(() => {
    current.current = value;
  }, [value]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const commit = (next: string) => {
    current.current = next;
    onChange(next);
  };

  const set = (i: number, d: string) => {
    const next = Array.from({ length }, (_, k) => current.current[k] ?? "");
    next[i] = d;
    // Keep digits contiguous: a cleared box in the middle closes the gap.
    commit(next.join("").slice(0, length));
  };

  const fill = (from: number, text: string) => {
    const head = current.current.slice(0, from);
    const next = (head + text).slice(0, length);
    commit(next);
    focus(next.length);
  };

  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      set(i - 1, "");
      focus(i - 1);
    } else if (e.key === "ArrowLeft") focus(i - 1);
    else if (e.key === "ArrowRight") focus(i + 1);
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    e.preventDefault();
    commit("");
    fill(0, pasted);
  };

  return (
    <div role="group" aria-label={label} className="flex gap-2 sm:gap-3">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={d}
          inputMode="numeric"
          autoComplete={i === 0 && !secret ? "one-time-code" : "off"}
          type={secret ? "password" : "text"}
          maxLength={length}
          autoFocus={autoFocus && i === 0}
          aria-label={`${label} digit ${i + 1}`}
          onPaste={onPaste}
          onKeyDown={(e) => onKey(i, e)}
          onChange={(e) => {
            let typed = e.target.value.replace(/\D/g, "");
            // Typing over a filled box: keep only the new digit.
            if (typed.length === 2 && digits[i] && typed.startsWith(digits[i])) typed = typed.slice(1);
            if (typed.length > 1) {
              // Autofill or a browser that ignored maxLength: spread it out.
              fill(i, typed);
              return;
            }
            set(i, typed);
            if (typed) focus(i + 1);
          }}
          className={`h-14 w-12 rounded-xl border bg-white text-center text-xl font-semibold text-ink shadow-sm transition focus:outline-none focus:ring-4 sm:w-14 ${
            invalid ? "border-danger-600 focus:ring-danger-50" : d ? "border-brand-400 focus:ring-brand-100" : "border-line focus:border-brand-500 focus:ring-brand-100"
          }`}
        />
      ))}
    </div>
  );
}
