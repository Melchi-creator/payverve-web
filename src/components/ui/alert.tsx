import type { ReactNode } from "react";

const tones = {
  info: "bg-brand-50 text-brand-900 border-brand-100",
  success: "bg-success-50 text-success-600 border-green-100",
  warning: "bg-warning-50 text-warning-600 border-amber-100",
  danger: "bg-danger-50 text-danger-600 border-red-100",
};

const icons = {
  info: "M12 8h.01M11 12h1v4h1",
  success: "M8 12.5l2.5 2.5L16 9.5",
  warning: "M12 8v5M12 16h.01",
  danger: "M12 8v5M12 16h.01",
};

export function Alert({ tone = "info", title, children }: { tone?: keyof typeof tones; title?: string; children?: ReactNode }) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}>
      <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="9.5" />
        <path d={icons[tone]} />
      </svg>
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? "mt-0.5 opacity-90" : ""}>{children}</div>}
      </div>
    </div>
  );
}
