import { Badge } from "@/components/ui/card";
import { dateTime, naira } from "@/lib/client";
import type { Charge } from "@/lib/types";

export function StatusBadge({ status }: { status: Charge["status"] }) {
  if (status === "paid") return <Badge tone="success">Paid</Badge>;
  if (status === "pending") return <Badge tone="warning">Pending</Badge>;
  return <Badge tone="neutral">Expired</Badge>;
}

export function ChargesTable({ charges }: { charges: Charge[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-semibold uppercase tracking-wide text-muted">
            <th className="px-6 py-3">Reference</th>
            <th className="px-6 py-3 text-right">Amount</th>
            <th className="px-6 py-3">Status</th>
            <th className="px-6 py-3">Method</th>
            <th className="px-6 py-3">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {charges.map((c) => (
            <tr key={c.reference} className="hover:bg-canvas/70">
              <td className="px-6 py-4 font-mono text-[13px]">{c.reference}</td>
              <td className="px-6 py-4 text-right font-semibold tabular-nums">{naira(c.amount)}</td>
              <td className="px-6 py-4"><StatusBadge status={c.status} /></td>
              <td className="px-6 py-4 capitalize text-muted">{c.method === "transfer" ? "Bank transfer" : c.method === "wallet" ? "PayVerve wallet" : c.method === "simulated" ? "Simulated" : "—"}</td>
              <td className="px-6 py-4 text-muted">{dateTime(c.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EmptyPayments({ title = "No payments yet", body }: { title?: string; body: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10.5h18M7 15h3" /></svg>
      </div>
      <p className="mt-4 font-semibold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>
    </div>
  );
}
