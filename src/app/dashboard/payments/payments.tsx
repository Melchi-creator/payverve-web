"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChargesTable, EmptyPayments } from "@/components/dashboard/charges-table";
import { useDashboard } from "@/components/dashboard/context";
import { PageHeader } from "@/components/dashboard/shell";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { api, ApiError, naira } from "@/lib/client";
import type { ChargePage, ChargeStatus } from "@/lib/types";

const FILTERS: { id: "" | ChargeStatus; label: string }[] = [
  { id: "", label: "All" },
  { id: "paid", label: "Paid" },
  { id: "pending", label: "Pending" },
  { id: "expired", label: "Expired" },
];

const PER_PAGE = 20;

export function Payments() {
  const { mode } = useDashboard();
  // A fresh list per mode: filters and page number start over.
  return <PaymentsFor key={mode} />;
}

function PaymentsFor() {
  const { onboarding, mode } = useDashboard();
  const [status, setStatus] = useState<"" | ChargeStatus>("");
  const [pageNo, setPageNo] = useState(1);
  const [data, setData] = useState<ChargePage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPage = useCallback(() => {
    const q = new URLSearchParams({ page: String(pageNo), per_page: String(PER_PAGE), mode });
    if (status) q.set("status", status);
    return api<ChargePage>(`/api/merchant/charges?${q}`)
      .then((d) => { setData(d); setError(null); })
      .catch((e) => {
        setError(e instanceof ApiError && e.status === 404 ? null : e instanceof Error ? e.message : "Couldn't load payments.");
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [status, pageNo, mode]);

  useEffect(() => { void fetchPage(); }, [fetchPage]);

  /** Loading is switched on by whatever asks for new data, never by the effect. */
  const load = () => { setLoading(true); void fetchPage(); };

  const pages = data ? Math.max(1, Math.ceil(data.total / data.per_page)) : 1;

  if (onboarding && !onboarding.merchant_created) {
    return (
      <>
        <PageHeader title="Payments" />
        <Card>
          <EmptyPayments title="Create your business first" body="Payments appear here once your business is set up and your server starts creating charges." />
          <div className="pb-10 text-center"><Link href="/dashboard/setup" className="font-semibold text-brand-700 hover:underline">Go to setup →</Link></div>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title={mode === "test" ? "Test payments" : "Payments"}
        subtitle={mode === "test" ? "Charges created with your test secret key. None of them moved real money." : "Every charge your server has created, newest first."}
        action={<Button variant="secondary" onClick={load} disabled={loading}>Refresh</Button>} />

      {data && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <Stat label={mode === "test" ? "Collected (test)" : "Collected"} value={naira(data.summary.paid_amount)} />
          <Stat label="Successful payments" value={String(data.summary.paid_count)} />
          <Stat label={status ? `${FILTERS.find((f) => f.id === status)?.label} charges` : "All charges"} value={String(data.total)} />
        </div>
      )}

      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-6 py-4" role="tablist" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button key={f.id || "all"} role="tab" aria-selected={status === f.id}
              onClick={() => { if (f.id !== status) { setLoading(true); setStatus(f.id); setPageNo(1); } }}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${status === f.id ? "bg-brand-600 text-white shadow-sm" : "text-muted hover:bg-canvas hover:text-ink"}`}>
              {f.label}
            </button>
          ))}
        </div>

        {error && <div className="p-6"><Alert tone="danger">{error}</Alert></div>}

        {loading && !data ? (
          <div className="flex justify-center py-16 text-brand-600"><Spinner className="h-7 w-7" /></div>
        ) : data && data.charges.length > 0 ? (
          <div className={loading ? "opacity-60 transition-opacity" : ""}><ChargesTable charges={data.charges} /></div>
        ) : !error ? (
          <EmptyPayments title={status ? `No ${status} ${mode === "test" ? "test " : ""}payments` : mode === "test" ? "No test payments yet" : "No payments yet"}
            body={mode === "test"
              ? "Create a charge with your sk_test_ key, then pay it on the checkout page with \"Simulate successful payment\"."
              : "Charges your server creates with your secret key show up here with their status."} />
        ) : null}

        {data && data.total > data.per_page && (
          <div className="flex items-center justify-between border-t border-line px-6 py-4 text-sm">
            <span className="text-muted">Page {data.page} of {pages} · {data.total} charges</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={pageNo <= 1 || loading} onClick={() => { setLoading(true); setPageNo((p) => p - 1); }}>Previous</Button>
              <Button size="sm" variant="secondary" disabled={pageNo >= pages || loading} onClick={() => { setLoading(true); setPageNo((p) => p + 1); }}>Next</Button>
            </div>
          </div>
        )}
      </Card>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums">{value}</p>
    </Card>
  );
}
