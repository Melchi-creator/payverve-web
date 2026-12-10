"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge, Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field, SelectField, TextArea } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Spinner } from "@/components/ui/spinner";
import { api, ApiError, dateTime } from "@/lib/client";
import { fullName, type AccountCheck, type AuditEntry, type CustomerDetail } from "@/lib/staff-types";

const MIN_REASON = 10;

export function CustomerRepair() {
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setCustomer(await api<CustomerDetail>(`/api/staff/customers/${id}`));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load this customer.");
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on open
    load();
  }, [load]);

  if (error) {
    return (
      <div className="space-y-4">
        <BackLink />
        <Alert tone="danger">{error}</Alert>
      </div>
    );
  }
  if (!customer) {
    return <div className="flex justify-center py-24 text-brand-600"><Spinner className="h-8 w-8" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <BackLink />
        <h1 className="mt-3 text-2xl font-bold tracking-tight">{fullName(customer)}</h1>
        <p className="mt-1 text-sm text-muted">
          {customer.email_address} · {customer.mobile_number}
          {customer.business_name ? ` · ${customer.business_name}` : ""} · joined {dateTime(customer.created_at)}
        </p>
      </div>

      <FixGuide />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <BankAccountCard customer={customer} onChanged={load} />
        <IdentityCard customer={customer} onChanged={load} />
      </div>

      <HistoryCard history={customer.history} />
    </div>
  );
}

function BackLink() {
  return (
    <Link href="/staff" className="text-sm font-semibold text-brand-700 hover:underline">← All customers</Link>
  );
}

function FixGuide() {
  const steps = [
    ["Check the account", "If the bank says KYC-incomplete, other banks can't pay this customer."],
    ["Find what's wrong", "Ask the customer for the name, date of birth and gender on their BVN, and their NIN slip. Compare below."],
    ["Correct the details", "Save the corrected values here, with the reason."],
    ["Ask BellBank to delete the client", "BellBank can't edit a client. Email their support with the account number and ask them to delete it."],
    ["Replace the account number", "Once BellBank confirms, create a new account from the corrected details, then check it again."],
  ];
  return (
    <Card className="p-6">
      <h2 className="text-base font-semibold">Fixing an account that can&apos;t receive money</h2>
      <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map(([title, body], i) => (
          <li key={title} className="flex gap-3 lg:flex-col lg:gap-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
            <div>
              <p className="text-sm font-semibold">{title}</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

const checkCopy: Record<AccountCheck["status"], { tone: "success" | "danger" | "warning" | "neutral"; label: string }> = {
  ok: { tone: "success", label: "Can receive money" },
  kyc_incomplete: { tone: "danger", label: "KYC incomplete" },
  unavailable: { tone: "warning", label: "Refused by the bank" },
  unknown: { tone: "neutral", label: "Couldn't check" },
};

function BankAccountCard({ customer, onChanged }: { customer: CustomerDetail; onChanged: () => Promise<void> }) {
  const account = customer.bank_account;
  const [check, setCheck] = useState<AccountCheck | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [replacing, setReplacing] = useState(false);
  const [replaced, setReplaced] = useState<string | null>(null);

  async function runCheck() {
    setChecking(true);
    setCheckError(null);
    try {
      setCheck(await api<AccountCheck>(`/api/staff/customers/${customer.id}/bank-account/check`, { method: "POST" }));
    } catch (err) {
      setCheckError(err instanceof ApiError ? err.message : "Couldn't reach the bank.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Bank account" description="The account number other banks pay into." />
      <div className="space-y-5 p-6">
        {replaced && (
          <Alert tone="success" title="Account number replaced">
            The new number is {replaced}. Run a check to confirm other banks can pay into it.
          </Alert>
        )}
        {!account ? (
          <p className="text-sm text-muted">No account number yet. One is created when the customer finishes identity verification.</p>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-muted">Account number</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold">{account.account_number}</dd>
              </div>
              <div>
                <dt className="text-muted">Bank</dt>
                <dd className="mt-0.5 capitalize">{account.bank_name}</dd>
              </div>
              <div>
                <dt className="text-muted">Created</dt>
                <dd className="mt-0.5">{dateTime(account.created_at)}</dd>
              </div>
              <div>
                <dt className="text-muted">Our status</dt>
                <dd className="mt-0.5 capitalize">{account.status}</dd>
              </div>
            </dl>

            <div className="rounded-xl border border-line bg-canvas/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm">
                  <p className="font-semibold">What a paying bank sees</p>
                  {check ? (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <Badge tone={checkCopy[check.status].tone}>{checkCopy[check.status].label}</Badge>
                      {check.account_name && <span className="text-muted">Name shown: <b className="text-ink">{check.account_name}</b></span>}
                      {check.message && check.status !== "ok" && <span className="text-muted">&ldquo;{check.message}&rdquo;</span>}
                    </div>
                  ) : (
                    <p className="mt-0.5 text-muted">Runs the name enquiry another bank runs before sending money.</p>
                  )}
                </div>
                <Button variant="secondary" size="sm" onClick={runCheck} loading={checking}>
                  {check ? "Check again" : "Check with bank"}
                </Button>
              </div>
              {checkError && <p className="mt-2 text-[13px] text-danger-600">{checkError}</p>}
            </div>

            <div className="border-t border-line pt-5">
              <p className="text-sm font-semibold">Replace account number</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                Only after BellBank has deleted the old client. A new account is created from the details on the
                right. If BellBank still has the old client, nothing changes.
              </p>
              <Button variant="danger" size="sm" className="mt-3" onClick={() => setReplacing(true)}>
                Replace account number…
              </Button>
            </div>
          </>
        )}
      </div>

      {account && (
        <ReplaceDialog open={replacing} customer={customer} accountNumber={account.account_number}
          onClose={() => setReplacing(false)}
          onDone={async (number) => {
            setReplacing(false);
            setReplaced(number);
            setCheck(null);
            await onChanged();
          }} />
      )}
    </Card>
  );
}

function ReplaceDialog({ open, customer, accountNumber, onClose, onDone }: {
  open: boolean;
  customer: CustomerDetail;
  accountNumber: string;
  onClose: () => void;
  onDone: (accountNumber: string) => Promise<void>;
}) {
  const [confirm, setConfirm] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await api<{ account_number: string }>(
        `/api/staff/customers/${customer.id}/bank-account/recreate`,
        { method: "POST", body: { confirm_account_number: confirm.trim(), reason: reason.trim() } },
      );
      setConfirm("");
      setReason("");
      await onDone(data.account_number);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't replace the account. Nothing was changed.");
    } finally {
      setLoading(false);
    }
  }

  const ready = confirm.trim() === accountNumber && reason.trim().length >= MIN_REASON;

  return (
    <Modal open={open} onClose={onClose} title="Replace account number"
      description={`${fullName(customer)} will get a new account number. Anyone who saved the old one must use the new one.`}>
      <form onSubmit={submit} className="space-y-4">
        <Alert tone="warning" title="Has BellBank deleted the old client?">
          If not, BellBank hands back the same account and nothing is changed. Ask them first.
        </Alert>
        {error && <Alert tone="danger">{error}</Alert>}
        <Field label={`Type ${accountNumber} to confirm`} inputMode="numeric" autoComplete="off" value={confirm}
          onChange={(e) => setConfirm(e.target.value.replace(/\D/g, "").slice(0, 10))} />
        <TextArea label="Reason" value={reason} onChange={(e) => setReason(e.target.value)}
          hint="Kept in the change history. e.g. BellBank deleted the client after the date of birth was corrected (ticket 1234)."
          maxLength={1000} />
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="danger" loading={loading} disabled={!ready}>Replace account number</Button>
        </div>
      </form>
    </Modal>
  );
}

function IdentityCard({ customer, onChanged }: { customer: CustomerDetail; onChanged: () => Promise<void> }) {
  const initial = {
    first_name: customer.first_name ?? "",
    middle_name: customer.middle_name ?? "",
    last_name: customer.last_name ?? "",
    date_of_birth: (customer.date_of_birth ?? "").slice(0, 10),
    gender: (customer.gender ?? "").toLowerCase(),
  };
  const [form, setForm] = useState(initial);
  const [nin, setNin] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const changed = (Object.keys(initial) as (keyof typeof initial)[]).filter((k) => form[k].trim() !== initial[k]);
  const ninReady = nin === "" || /^\d{11}$/.test(nin);
  const canSave = (changed.length > 0 || nin !== "") && ninReady && reason.trim().length >= MIN_REASON;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(null);
    setLoading(true);
    const body: Record<string, string> = { reason: reason.trim() };
    for (const k of changed) body[k] = form[k].trim();
    if (nin) body.nin = nin;
    try {
      const data = await api<{ changed: string[] }>(`/api/staff/customers/${customer.id}/identity`, { method: "PUT", body });
      setSaved(data.changed);
      setNin("");
      setReason("");
      await onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save. Nothing was changed.");
    } finally {
      setLoading(false);
    }
  }

  const set = (k: keyof typeof initial) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  return (
    <Card>
      <CardHeader title="Identity details"
        description="Must match the customer's BVN record exactly. Changing them here doesn't update the bank until the account number is replaced." />
      <form onSubmit={submit} className="space-y-5 p-6">
        <dl className="grid grid-cols-3 gap-3 rounded-xl bg-canvas/70 p-4 text-sm">
          <div>
            <dt className="text-muted">BVN</dt>
            <dd className="mt-0.5 font-mono">{customer.kyc.bvn_last4 ? `•••••••${customer.kyc.bvn_last4}` : "—"}</dd>
          </div>
          <div>
            <dt className="text-muted">NIN</dt>
            <dd className="mt-0.5 font-mono">{customer.kyc.nin_last4 ? `•••••••${customer.kyc.nin_last4}` : "—"}</dd>
          </div>
          <div className="col-span-3 sm:col-span-1">
            <dt className="text-muted">Address</dt>
            <dd className="mt-0.5 break-words">{customer.kyc.address ?? "—"}</dd>
          </div>
        </dl>

        {saved && <Alert tone="success" title="Saved">Updated: {saved.map((f) => f.replace(/_/g, " ")).join(", ")}.</Alert>}
        {error && <Alert tone="danger">{error}</Alert>}

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="First name" value={form.first_name} onChange={set("first_name")} autoComplete="off" />
          <Field label="Middle name" value={form.middle_name} onChange={set("middle_name")} autoComplete="off" hint="Leave empty if none" />
          <Field label="Last name" value={form.last_name} onChange={set("last_name")} autoComplete="off" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date of birth" type="date" value={form.date_of_birth} onChange={set("date_of_birth")} />
          <SelectField label="Gender" value={form.gender} onChange={set("gender")}>
            <option value="" disabled>Choose</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
          </SelectField>
        </div>
        <Field label="New NIN" inputMode="numeric" autoComplete="off" value={nin}
          onChange={(e) => setNin(e.target.value.replace(/\D/g, "").slice(0, 11))}
          error={nin && !ninReady ? "A NIN is 11 digits." : null}
          hint="Only if the NIN is wrong. Leave empty to keep the current one." />
        <TextArea label="Reason for the change" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={1000}
          hint="Kept in the change history. Say what didn't match and how you confirmed it." />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-muted">
            {changed.length || nin
              ? `Will change: ${[...changed, ...(nin ? ["nin"] : [])].map((f) => f.replace(/_/g, " ")).join(", ")}`
              : "No changes yet."}
          </p>
          <Button type="submit" loading={loading} disabled={!canSave}>Save details</Button>
        </div>
      </form>
    </Card>
  );
}

const actionLabel: Record<string, string> = {
  "identity.update": "Identity corrected",
  "bank_account.recreate": "Account number replaced",
};

function describe(entry: AuditEntry) {
  return Object.entries(entry.changes)
    .filter(([k]) => k !== "retired")
    .map(([field, value]) => {
      const name = field.replace(/_/g, " ");
      if (value && typeof value === "object" && "from" in value) {
        const v = value as { from: unknown; to: unknown };
        return `${name}: ${v.from ?? "—"} → ${v.to ?? "—"}`;
      }
      if (value && typeof value === "object" && "to_last4" in value) {
        return `${name}: changed (now ends ${(value as { to_last4: string }).to_last4})`;
      }
      return `${name}: changed`;
    });
}

function HistoryCard({ history }: { history: AuditEntry[] }) {
  return (
    <Card>
      <CardHeader title="Change history" description="Every staff change to this customer, newest first." />
      {history.length === 0 ? (
        <p className="px-6 py-8 text-sm text-muted">No staff changes yet.</p>
      ) : (
        <ul className="divide-y divide-line">
          {history.map((entry) => (
            <li key={entry.id} className="px-6 py-4 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">{actionLabel[entry.action] ?? entry.action}</p>
                <p className="text-muted">{dateTime(entry.created_at)} · {entry.admin}</p>
              </div>
              <ul className="mt-1.5 space-y-0.5 text-muted">
                {describe(entry).map((line) => <li key={line}>{line}</li>)}
              </ul>
              <p className="mt-2 rounded-lg bg-canvas px-3 py-2 text-[13px] text-ink/80">&ldquo;{entry.reason}&rdquo;</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
