import Link from "next/link";
import { useId } from "react";

/**
 * PayVerve mark, drawn to match the three flowing strokes of the app logo.
 * Swap for the official SVG by replacing this component's <svg>.
 */
export function LogoMark({ className = "h-9 w-9", light = false }: { className?: string; light?: boolean }) {
  // Unique per instance: the dashboard renders the logo twice (sidebar and
  // mobile header) and a duplicate gradient id inside a hidden element
  // leaves the other one with no fill.
  const id = `pv-mark-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light ? "#ffffff" : "#2f7ff0"} />
          <stop offset="1" stopColor={light ? "#cfe2ff" : "#1046ab"} />
        </linearGradient>
      </defs>
      {[6, 18, 30].map((x) => (
        <path
          key={x}
          d={`M${x} 6c3 8 -2 14 2 22s7 9 6 14`}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

export function Logo({ light = false, sub = true, href = "/" }: { light?: boolean; sub?: boolean; href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="PayVerve home">
      <LogoMark light={light} />
      <span className="flex flex-col leading-none">
        <span className={`text-xl font-bold tracking-tight ${light ? "text-white" : "text-brand-700"}`}>
          PayVerve
        </span>
        {sub && (
          <span className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${light ? "text-brand-100" : "text-muted"}`}>
            Business
          </span>
        )}
      </span>
    </Link>
  );
}
