"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/ui/logo";
import { api } from "@/lib/client";
import { setupSteps, useDashboard } from "./context";

const icons: Record<string, ReactNode> = {
  home: <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />,
  setup: <><path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z" /></>,
  payments: <><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10.5h18M7 15h3" /></>,
  settings: <><path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13.5 6l-3 12" /></>,
  account: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
  docs: <><path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z" /><path d="M14 3.5V8h4M9 12.5h6M9 16h6" /></>,
  logout: <><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" /><path d="M10 16l-4-4 4-4M6 12h10" /></>,
};

function Icon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { onboarding, mode, setMode } = useDashboard();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const steps = onboarding ? setupSteps(onboarding) : [];
  const remaining = steps.filter((s) => !s.done).length;

  const nav = [
    { href: "/dashboard", label: "Home", icon: "home" },
    ...(onboarding && remaining > 0 ? [{ href: "/dashboard/setup", label: "Get started", icon: "setup", badge: `${steps.length - remaining}/${steps.length}` }] : []),
    { href: "/dashboard/payments", label: "Payments", icon: "payments" },
    { href: "/dashboard/settings", label: "API & Webhooks", icon: "settings" },
    { href: "/dashboard/account", label: "Account & security", icon: "account" },
  ];

  async function logout() {
    setLeaving(true);
    try {
      await api("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  const initials = onboarding ? `${onboarding.first_name[0] ?? ""}${onboarding.last_name[0] ?? ""}` : "";
  const business = onboarding?.business_name ?? onboarding?.pending_business_name;

  const sidebar = (
    <div className="flex h-full flex-col px-5 py-7">
      <div className="px-2"><Logo href="/dashboard" /></div>

      {onboarding?.merchant_created && (
        <div className="mt-8 px-1">
          <div className="grid grid-cols-2 rounded-xl border border-line bg-canvas p-1" role="radiogroup" aria-label="Dashboard mode">
            {(["live", "test"] as const).map((m) => (
              <button key={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)}
                className={`rounded-lg py-1.5 text-sm font-semibold transition ${mode === m
                  ? m === "test" ? "bg-amber-400 text-amber-950 shadow-sm" : "bg-white text-ink shadow-sm"
                  : "text-muted hover:text-ink"}`}>
                {m === "live" ? "Live" : "Test"}
              </button>
            ))}
          </div>
        </div>
      )}

      <nav className="mt-8 flex-1 space-y-1" aria-label="Main">
        {nav.map((item) => {
          const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition-colors ${
                active ? "bg-brand-50 text-brand-700" : "text-muted hover:bg-canvas hover:text-ink"}`}>
              <Icon name={item.icon} />
              <span className="flex-1">{item.label}</span>
              {"badge" in item && item.badge && (
                <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">{item.badge}</span>
              )}
            </Link>
          );
        })}

        <div className="my-5 border-t border-line" />

        <Link href="/dashboard/settings#quickstart" onClick={() => setOpen(false)}
          className="flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold text-muted hover:bg-canvas hover:text-ink">
          <Icon name="docs" /> Quickstart
        </Link>
        <button onClick={logout} disabled={leaving}
          className="flex w-full items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold text-muted hover:bg-canvas hover:text-ink disabled:opacity-60">
          <Icon name="logout" /> {leaving ? "Signing out…" : "Log out"}
        </button>
      </nav>

      {onboarding && (
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-canvas p-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-sm font-bold uppercase text-white">{initials}</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{business ?? `${onboarding.first_name} ${onboarding.last_name}`}</p>
            <p className="truncate text-xs text-muted">{onboarding.email_address}</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-white lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-brand-950/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 animate-fade-up bg-white shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white/85 px-5 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="-ml-1 rounded-lg p-2 hover:bg-canvas">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <Logo href="/dashboard" sub={false} />
          <span className="w-8" />
        </header>
        {mode === "test" && onboarding?.merchant_created && (
          <div className="sticky top-16 z-20 border-b border-amber-300 bg-amber-100 px-5 py-2 text-center text-sm font-semibold text-amber-900 lg:top-0">
            Test mode: you&apos;re viewing test data. Test payments never move real money.{" "}
            <button onClick={() => setMode("live")} className="underline underline-offset-2">Switch to live</button>
          </div>
        )}
        <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1.5 text-[15px] text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
