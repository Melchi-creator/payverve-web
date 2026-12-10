"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { api, ApiError } from "@/lib/client";
import { fullName, type CustomerSummary } from "@/lib/staff-types";

export function CustomerSearch() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<CustomerSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function search(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      setResults(await api<CustomerSummary[]>(`/api/staff/customers?q=${encodeURIComponent(q.trim())}`));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6 space-y-5">
      <form onSubmit={search} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field label="Email, phone, name, username or account number" className="flex-1" value={q}
          onChange={(e) => setQ(e.target.value)} placeholder="e.g. 1000170930 or ada@kebistores.com" autoFocus />
        <Button type="submit" size="lg" loading={loading} disabled={q.trim().length < 3}>Search</Button>
      </form>

      {error && <Alert tone="danger">{error}</Alert>}

      {results && (
        <Card>
          {results.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-muted">No customer matches &ldquo;{q.trim()}&rdquo;.</p>
          ) : (
            <ul className="divide-y divide-line">
              {results.map((c) => (
                <li key={c.id}>
                  <Link href={`/staff/customers/${c.id}`}
                    className="flex flex-col gap-1 px-6 py-4 hover:bg-canvas sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{fullName(c)}</p>
                      <p className="truncate text-sm text-muted">
                        {c.email_address} · {c.mobile_number}
                        {c.business_name ? ` · ${c.business_name}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm text-muted">
                      {c.account_number ?? "No account number"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
