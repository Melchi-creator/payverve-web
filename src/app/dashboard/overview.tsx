"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ChargesTable, EmptyPayments } from "@/components/dashboard/charges-table";
import { setupSteps, useDashboard } from "@/components/dashboard/context";
import { Alert } from "@/components/ui/alert";
import { Card, CardHeader } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy";
import { Spinner } from "@/components/ui/spinner";
import { api, naira } from "@/lib/client";
import type { ChargePage, Merchant } from "@/lib/types";

type Receiving = {
  status: "ok" | "kyc_incomplete" | "unavailable" | "unknown" | "no_account";
  account_number?: string;
};

type WalletBalance = { balance: string | null; currency: string; is_active?: boolean };

const blocked = (r: Receiving | null) => r?.status === "kyc_incomplete" || r?.status === "unavailable";

export function Overview() {
  const { onboarding, loading, error, mode } = useDashboard();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [page, setPage] = useState<ChargePage | null>(null);
  const [hidden, setHidden] = useState(false);
  const [receiving, setReceiving] = useState<Receiving | null>(null);
  const [wallet, setWallet] = useState<WalletBalance | null>(null);

  // The wallet only ever holds real money, so it is the same in both modes.
  useEffect(() => {
    if (!onboarding) return;
    api<WalletBalance>("/api/me/wallet").then(setWallet).catch(() => {});
  }, [onboarding]);

  useEffect(() => {
    if (!onboarding?.merchant_created) return;
    api<Merchant>("/api/merchant").then(setMerchant).catch(() => {});
  }, [onboarding?.merchant_created]);

  useEffect(() => {
    if (!onboarding?.merchant_created) return;
    api<ChargePage>(`/api/merchant/charges?per_page=5&mode=${mode}`).then(setPage).catch(() => {});
  }, [onboarding?.merchant_created, mode]);

  // Whether other banks can actually pay into the account number. An account
  // BellBank marked KYC-incomplete looks fine here but refuses every transfer.
  useEffect(() => {
    if (!onboarding?.settlement_account_ready) return;
    api<Receiving>("/api/me/receiving").then(setReceiving).catch(() => {});
  }, [onboarding?.settlement_account_ready]);

  if (loading) return <div className="flex justify-center py-24 text-brand-600"><Spinner className="h-8 w-8" /></div>;
  if (error || !onboarding) return <Alert tone="danger">{error ?? "Couldn't load your dashboard."}</Alert>;

  const steps = setupSteps(onboarding);
  const remaining = steps.filter((s) => !s.done);
  const businessName = onboarding.business_name ?? onboarding.pending_business_name;

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight">Welcome back</h1>
          <p className="mt-1 text-lg text-ink/80">{onboarding.first_name} {onboarding.last_name}{businessName ? <span className="text-muted"> · {businessName}</span> : null}</p>
        </div>
        {mode === "test" && onboarding.merchant_created ? (
          <span className="hidden items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900 sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> Test mode: simulated payments only
          </span>
        ) : onboarding.ready_to_accept_payments && !blocked(receiving) ? (
          <span className="hidden items-center gap-2 rounded-full bg-success-50 px-3 py-1.5 text-sm font-semibold text-success-600 sm:inline-flex">
            <span className="h-2 w-2 animate-pulse rounded-full bg-success-600" /> Live: accepting payments
          </span>
        ) : null}
      </div>

      {receiving?.status === "kyc_incomplete" && (
        <Alert tone="danger" title="Your account number can't receive money yet">
          Banks are refusing transfers to {receiving.account_number} because the bank couldn&apos;t complete your
          identity check. This usually means your name, date of birth or gender doesn&apos;t exactly match your BVN
          record. Contact <a href="mailto:help@payverve.com" className="font-semibold underline">help@payverve.com</a>{" "}
          with your BVN details and we&apos;ll fix it.
        </Alert>
      )}
      {receiving?.status === "unavailable" && (
        <Alert tone="warning" title="We couldn't confirm your account number with the bank">
          Transfers to {receiving.account_number} may fail. If customers tell you a transfer was refused, contact{" "}
          <a href="mailto:help@payverve.com" className="font-semibold underline">help@payverve.com</a>.
        </Alert>
      )}

      {remaining.length > 0 && (
        <Card className="overflow-hidden">
          <div className="grid gap-6 p-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="text-sm font-semibold text-brand-600">{steps.length - remaining.length} of {steps.length} steps done</p>
              <h2 className="mt-1 text-lg font-semibold">Finish setting up to accept payments</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {steps.map((s) => (
                  <li key={s.id} className={`flex items-center gap-2 text-sm ${s.done ? "text-muted line-through decoration-line" : "text-ink"}`}>
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full ${s.done ? "bg-success-50 text-success-600" : "ring-1 ring-line"}`}>
                      {s.done && <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
                    </span>
                    {s.title}
                  </li>
                ))}
              </ul>
            </div>
            <Link href="/dashboard/setup" className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">
              Continue setup →
            </Link>
          </div>
        </Card>
      )}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted">Wallet balance</p>
              <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">
                {hidden ? "₦ ••••••" : wallet?.balance != null ? naira(wallet.balance) : "—"}
              </p>
              <p className="mt-2 text-sm text-muted">
                {wallet && wallet.balance == null
                  ? "Your wallet opens once your identity is verified."
                  : mode === "test" ? "Real money. Test payments never change it." : "Payments and deposits land here."}
              </p>
            </div>
          </div>
        </Card>

        <div className="relative overflow-hidden rounded-2xl bg-brand-100 p-6 shadow-card">
          <div aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/40" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-brand-900/80">{mode === "test" ? "Total collected (test)" : "Total collected"}</p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-brand-950 tabular-nums">
                {hidden ? "₦ ••••••" : naira(page?.summary.paid_amount ?? 0)}
              </p>
              <p className="mt-2 text-sm text-brand-900/70">{page?.summary.paid_count ?? 0} successful {mode === "test" ? "test " : ""}payments</p>
            </div>
            <button onClick={() => setHidden((h) => !h)} aria-label={hidden ? "Show amount" : "Hide amount"} className="rounded-lg p-1.5 text-brand-900/70 hover:bg-white/50">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" />
                {hidden && <path d="M4 4l16 16" />}
              </svg>
            </button>
          </div>
        </div>

        <Card className="p-6 md:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-muted">Settlement account</p>
            {mode !== "test" && merchant?.settlement_account_number && (
              <CopyButton value={merchant.settlement_account_number} className="-my-1.5 shrink-0" />
            )}
          </div>
          {mode === "test" && onboarding.merchant_created ? (
            <div className="mt-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">No bank account in test mode</p>
              <p className="mt-1">Test payments never touch a bank. Pay a test charge with the simulate buttons on its checkout page. Don&apos;t send real money to your live account to test.</p>
            </div>
          ) : merchant?.settlement_account_number ? (
            <div className="mt-2">
              <p className="text-2xl font-bold tracking-wider tabular-nums xl:text-xl 2xl:text-2xl">{merchant.settlement_account_number}</p>
              <p className="mt-1 text-sm text-muted">{merchant.settlement_bank} · NGN</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">Your account number appears here once your identity is verified. Buyers transfer to it at checkout.</p>
          )}
        </Card>
      </div>

      <section>
        <h2 className="text-xl font-bold tracking-tight">Quick access</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Tile href="/dashboard/payments" label="Payments" icon={<><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10.5h18" /></>} />
          <Tile href="/dashboard/settings" label="API keys" icon={<><circle cx="8" cy="15" r="4" /><path d="M11 12l8-8M16 7l2 2M14 9l2 2" /></>} />
          <Tile href="/dashboard/settings#webhooks" label="Webhooks" icon={<path d="M13 3 4.5 13.5H11L10 21l8.5-10.5H12z" />} />
          <Tile href="/dashboard/settings#quickstart" label="Quickstart" icon={<path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13.5 6l-3 12" />} />
        </div>
      </section>

      <Card>
        <CardHeader title="Recent payments" action={<Link href="/dashboard/payments" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>} />
        {page && page.charges.length > 0 ? (
          <ChargesTable charges={page.charges} />
        ) : (
          <EmptyPayments body={onboarding.merchant_created
            ? "When your server creates a charge, it shows up here. Use the quickstart to make your first test payment."
            : "Finish setup to get your API keys, then your payments will show up here."} />
        )}
      </Card>
    </div>
  );
}

function Tile({ href, label, icon }: { href: string; label: string; icon: ReactNode }) {
  return (
    <Link href={href} className="group flex flex-col items-center gap-3 rounded-2xl border border-line bg-white px-4 py-6 text-sm font-medium shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
      </span>
      {label}
    </Link>
  );
}
