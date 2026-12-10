import Image from "next/image";
import Link from "next/link";
import logo from "../../../public/brand/payverve-logo.png";
import logoWhite from "../../../public/brand/payverve-logo-white.png";

/**
 * Official PayVerve logo (mark and wordmark). The colour version is for light
 * backgrounds; `light` switches to the all-white version for the blue panels.
 */
export function Logo({ light = false, sub = true, href = "/" }: { light?: boolean; sub?: boolean; href?: string }) {
  return (
    <Link href={href} className="inline-flex flex-col items-start" aria-label="PayVerve home">
      <Image src={light ? logoWhite : logo} alt="PayVerve" priority className="h-8 w-auto" />
      {sub && (
        <span
          className={`mt-1.5 pl-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] ${
            light ? "text-brand-100" : "text-muted"
          }`}
        >
          Business
        </span>
      )}
    </Link>
  );
}
