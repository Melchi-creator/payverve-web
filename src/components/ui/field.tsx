"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";

const control =
  "w-full rounded-xl border bg-white px-3.5 text-[15px] text-ink placeholder:text-slate-400 shadow-sm transition focus:outline-none focus:ring-4 disabled:bg-canvas";
const ok = "border-line focus:border-brand-500 focus:ring-brand-100";
const bad = "border-danger-600 focus:border-danger-600 focus:ring-danger-50";

type Common = { label: string; hint?: ReactNode; error?: string | null; trailing?: ReactNode };

export function Field({ label, hint, error, trailing, className = "", ...props }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const [reveal, setReveal] = useState(false);
  const isPassword = props.type === "password";
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          {...props}
          type={isPassword && reveal ? "text" : props.type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          className={`${control} h-11 ${error ? bad : ok} ${isPassword || trailing ? "pr-16" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            className="absolute inset-y-0 right-2 my-1.5 rounded-lg px-2.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
          >
            {reveal ? "Hide" : "Show"}
          </button>
        )}
        {trailing && !isPassword && <div className="absolute inset-y-0 right-3 flex items-center">{trailing}</div>}
      </div>
      {(error || hint) && (
        <p id={`${id}-note`} className={`mt-1.5 text-[13px] ${error ? "text-danger-600" : "text-muted"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

export function SelectField({
  label, hint, error, children, className = "", ...props
}: Common & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      <select id={id} {...props} aria-invalid={error ? true : undefined}
        className={`${control} h-11 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22 fill=%22%235d6b82%22><path d=%22M5.5 7.5 10 12l4.5-4.5%22 stroke=%22%235d6b82%22 stroke-width=%221.6%22 fill=%22none%22/></svg>')] bg-[length:18px] bg-[right_12px_center] bg-no-repeat pr-10 ${error ? bad : ok}`}>
        {children}
      </select>
      {(error || hint) && <p className={`mt-1.5 text-[13px] ${error ? "text-danger-600" : "text-muted"}`}>{error || hint}</p>}
    </div>
  );
}

export function TextArea({ label, hint, error, className = "", ...props }: Common & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      <textarea id={id} {...props} aria-invalid={error ? true : undefined}
        className={`${control} min-h-24 py-2.5 ${error ? bad : ok}`} />
      {(error || hint) && <p className={`mt-1.5 text-[13px] ${error ? "text-danger-600" : "text-muted"}`}>{error || hint}</p>}
    </div>
  );
}
