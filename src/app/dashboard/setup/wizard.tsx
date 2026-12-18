"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { setupSteps, useDashboard } from "@/components/dashboard/context";
import { SecretsReveal, type RevealedSecret } from "@/components/dashboard/secrets-reveal";
import { PageHeader } from "@/components/dashboard/shell";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CodeInput } from "@/components/ui/code-input";
import { Field, SelectField, TextArea } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { api, ApiError } from "@/lib/client";
import type { IssuedKeys, Onboarding } from "@/lib/types";

const DESCRIPTIONS: Record<string, string> = {
  email: "Confirms you own the address we send payment alerts to.",
  pin: "Protects key changes and payouts. You'll enter it to replace keys or move webhooks.",
  kyc: "Your BVN, NIN and address. Required by CBN and gives you the account buyers pay into.",
  business: "Registers your shop and issues the API keys your server uses.",
};

export function SetupWizard() {
  const { onboarding, loading, error, reload } = useDashboard();
  const [revealed, setRevealed] = useState<RevealedSecret[] | null>(null);

  if (loading) return <div className="flex justify-center py-24 text-brand-600"><Spinner className="h-8 w-8" /></div>;
  if (error || !onboarding) return <Alert tone="danger">{error ?? "Couldn't load your setup."}</Alert>;

  const steps = setupSteps(onboarding);
  const current = steps.find((s) => !s.done)?.id ?? null;
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <>
      <PageHeader
        title="Get started"
        subtitle="Four short steps and you're ready to accept payments."
        action={
          <div className="w-56">
            <div className="flex justify-between text-sm"><span className="text-muted">Progress</span><span className="font-semibold">{doneCount} of {steps.length}</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-50">
              <div className="h-full rounded-full bg-brand-600 transition-all duration-500" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
            </div>
          </div>
        }
      />

      {!current && (
        <Card className="mb-6 overflow-hidden">
          <div className="flex flex-wrap items-center gap-5 bg-gradient-to-r from-brand-600 to-brand-700 p-6 text-white">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            </div>
            <div className="flex-1">
              <p className="text-lg font-semibold">You&apos;re all set</p>
              <p className="text-brand-100">Your business can now accept payments through the PayVerve API.</p>
            </div>
            <Link href="/dashboard/settings" className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">View API keys</Link>
          </div>
        </Card>
      )}

      <ol className="space-y-4">
        {steps.map((step, i) => {
          const active = step.id === current;
          return (
            <li key={step.id}>
              <Card className={`transition-shadow ${active ? "ring-2 ring-brand-500/60 shadow-lift" : ""}`}>
                <div className="flex items-start gap-4 p-5 sm:p-6">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    step.done ? "bg-success-50 text-success-600" : active ? "bg-brand-600 text-white" : "bg-canvas text-muted ring-1 ring-line"}`}>
                    {step.done ? <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className={`font-semibold ${step.done || active ? "text-ink" : "text-muted"}`}>{step.title}</h2>
                      {step.done && <span className="text-xs font-semibold text-success-600">Completed</span>}
                    </div>
                    <p className="mt-1 text-sm text-muted">{DESCRIPTIONS[step.id]}</p>
                    {active && (
                      <div className="mt-6 max-w-lg animate-fade-up">
                        {step.id === "pin" && <PinStep onDone={reload} />}
                        {step.id === "kyc" && <KycStep onboarding={onboarding} onDone={reload} />}
                        {step.id === "business" && (
                          <BusinessStep
                            defaultName={onboarding.pending_business_name ?? ""}
                            onIssued={(keys) => {
                              const list: RevealedSecret[] = [
                                { label: "Public key", value: keys.public_key },
                                { label: "Secret key", value: keys.secret_key },
                              ];
                              if (keys.webhook_secret) list.push({ label: "Webhook secret", value: keys.webhook_secret });
                              if (keys.test) {
                                list.push({ label: "Test public key", value: keys.test.public_key });
                                list.push({ label: "Test secret key", value: keys.test.secret_key });
                                list.push({ label: "Test webhook secret", value: keys.test.webhook_secret });
                              }
                              setRevealed(list);
                            }}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ol>

      <SecretsReveal
        open={revealed !== null}
        title="Your API keys are ready"
        secrets={revealed ?? []}
        onDone={() => { setRevealed(null); void reload(); }}
      />
    </>
  );
}

function StepForm({ onSubmit, children }: { onSubmit: (e: FormEvent) => void; children: ReactNode }) {
  return <form onSubmit={onSubmit} className="space-y-5" noValidate>{children}</form>;
}

function PinStep({ onDone }: { onDone: () => Promise<void> }) {
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const mismatch = confirm.length === 4 && confirm !== pin;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pin.length !== 4 || confirm !== pin) return;
    setLoading(true);
    setError(null);
    try {
      await api("/api/account/pin", { method: "POST", body: { transaction_pin: pin } });
      await onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save your PIN.");
      setLoading(false);
    }
  }

  return (
    <StepForm onSubmit={submit}>
      {error && <Alert tone="danger">{error}</Alert>}
      <div>
        <p className="mb-2 text-sm font-medium">Choose a 4-digit PIN</p>
        <CodeInput length={4} value={pin} onChange={setPin} secret autoFocus label="New PIN" />
        <p className="mt-2 text-[13px] text-muted">
          Avoid easy ones like 1234 or your birth year.
        </p>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium">Confirm PIN</p>
        <CodeInput length={4} value={confirm} onChange={setConfirm} secret label="Confirm PIN" invalid={mismatch} />
        {mismatch && <p className="mt-2 text-[13px] text-danger-600">PINs don&apos;t match.</p>}
      </div>
      <Button type="submit" loading={loading} disabled={pin.length !== 4 || confirm !== pin}>Save PIN</Button>
    </StepForm>
  );
}

/** The fields a failed BVN check named, from the API error body. */
/** Which personal details a failed identity check disagreed with, and which record it was checked against. */
function failedCheck(err: unknown): { identifier: string | null; fields: string[] } {
  if (!(err instanceof ApiError)) return { identifier: null, fields: [] };
  const data = (err.body as { data?: { mismatched_fields?: unknown; identifier?: unknown } } | undefined)?.data;
  const fields = data?.mismatched_fields;
  return {
    identifier: typeof data?.identifier === "string" ? data.identifier : null,
    // "bvn"/"nin" mean the number itself wasn't found: that is fixed in its own field, not in the details.
    fields: Array.isArray(fields) ? fields.filter((f): f is string => typeof f === "string" && f !== "bvn" && f !== "nin") : [],
  };
}

function KycStep({ onboarding, onDone }: { onboarding: Onboarding; onDone: () => Promise<void> }) {
  const { kyc } = onboarding;
  const [bvn, setBvn] = useState("");
  const [nin, setNin] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);

  const need = { bvn: !kyc.bvn_present, nin: !kyc.nin_present, address: !kyc.address_present };
  // BVN and NIN checks share one daily limit.
  const outOfAttempts = (need.bvn || need.nin) && kyc.bvn_attempts_left <= 0;
  // Details can only be corrected until the BVN passes; after that they are locked.
  const editorOpen = editing && need.bvn;
  const valid =
    !editorOpen &&
    !outOfAttempts &&
    (!need.bvn || /^\d{11}$/.test(bvn)) &&
    (!need.nin || /^\d{11}$/.test(nin)) &&
    (!need.address || address.trim().length >= 10);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setLoading(true);
    setError(null);
    const body: Record<string, string> = {};
    if (need.bvn) body.bvn = bvn;
    if (need.nin) body.nin = nin;
    if (need.address) body.address = address.trim();
    try {
      await api("/api/account/kyc", { method: "PUT", body });
      setWrong([]);
      await onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn't verify those details.");
      const { identifier, fields } = failedCheck(err);
      // A BVN mismatch is fixed by correcting the details, so open them. A NIN
      // mismatch is checked after the BVN passed, when the details are locked:
      // the NIN itself is the likely mistake.
      const canCorrect = identifier === "bvn" && fields.length > 0;
      setWrong(canCorrect ? fields : []);
      setEditing(canCorrect);
      if (identifier === "nin") setNin("");
      await onDone(); // some fields may have been saved even if one failed; also refreshes attempts left
      setLoading(false);
    }
  }

  const digits = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) =>
    set(e.target.value.replace(/\D/g, "").slice(0, 11));

  return (
    <div className="space-y-5">
      {error && <Alert tone="danger">{error}</Alert>}
      {outOfAttempts && (
        <Alert tone="danger">
          Too many failed identity checks. You can try again 24 hours after your last attempt, or contact support.
        </Alert>
      )}
      <Alert tone="info">
        We check your name, date of birth and gender against your BVN and NIN. Both are encrypted and never shown in full again.
      </Alert>
      {need.bvn && (
        <IdentityDetails
          onboarding={onboarding}
          editing={editorOpen}
          wrong={wrong}
          onEdit={() => setEditing(true)}
          onClose={() => setEditing(false)}
          onSaved={async () => {
            setEditing(false);
            setWrong([]);
            setError(null);
            await onDone();
          }}
        />
      )}
      <StepForm onSubmit={submit}>
        {need.bvn ? (
          <Field label="Bank Verification Number (BVN)" inputMode="numeric" value={bvn} onChange={digits(setBvn)}
            placeholder="11 digits" autoComplete="off" disabled={outOfAttempts}
            hint={kyc.bvn_attempts_left < 5 && !outOfAttempts
              ? `${kyc.bvn_attempts_left} attempt${kyc.bvn_attempts_left === 1 ? "" : "s"} left today.`
              : "Dial *565*0# on your registered line to get it."} />
        ) : <Done label="BVN verified" />}
        {need.nin ? (
          <Field label="National Identification Number (NIN)" inputMode="numeric" value={nin} onChange={digits(setNin)}
            placeholder="11 digits" autoComplete="off" disabled={outOfAttempts}
            hint={!need.bvn && kyc.bvn_attempts_left < 5 && !outOfAttempts
              ? `${kyc.bvn_attempts_left} attempt${kyc.bvn_attempts_left === 1 ? "" : "s"} left today.`
              : "Dial *346# on your registered line to get it."} />
        ) : <Done label="NIN added" />}
        {need.address ? (
          <TextArea label="Residential address" value={address} onChange={(e) => setAddress(e.target.value)}
            placeholder="House number, street, city, state" autoComplete="street-address" />
        ) : <Done label="Address added" />}
        <Button type="submit" loading={loading} disabled={!valid}>Verify identity</Button>
        {editorOpen && <p className="text-[13px] text-muted">Save or cancel your details first.</p>}
      </StepForm>
    </div>
  );
}

const formatDob = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-NG", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`)) : "Not set";

const capitalised = (s: string | null) => (s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "Not set");

/** Name, date of birth and gender as the BVN check will compare them, with a way to correct them. */
function IdentityDetails({
  onboarding, editing, wrong, onEdit, onClose, onSaved,
}: {
  onboarding: Onboarding;
  editing: boolean;
  wrong: string[];
  onEdit: () => void;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [first, setFirst] = useState(onboarding.first_name ?? "");
  const [middle, setMiddle] = useState(onboarding.middle_name ?? "");
  const [last, setLast] = useState(onboarding.last_name ?? "");
  const [dob, setDob] = useState(onboarding.date_of_birth ?? "");
  const [gender, setGender] = useState((onboarding.gender ?? "").toLowerCase());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const flag = (field: string) => (wrong.includes(field) ? "Doesn't match your BVN record." : null);
  const valid = first.trim() && last.trim() && /^\d{4}-\d{2}-\d{2}$/.test(dob) && (gender === "male" || gender === "female");

  function cancel() {
    setFirst(onboarding.first_name ?? "");
    setMiddle(onboarding.middle_name ?? "");
    setLast(onboarding.last_name ?? "");
    setDob(onboarding.date_of_birth ?? "");
    setGender((onboarding.gender ?? "").toLowerCase());
    setError(null);
    onClose();
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setSaving(true);
    setError(null);
    try {
      await api("/api/account/profile", {
        method: "PUT",
        body: { first_name: first.trim(), middle_name: middle.trim(), last_name: last.trim(), date_of_birth: dob, gender },
      });
      await onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save your details.");
    } finally {
      setSaving(false);
    }
  }

  if (!editing) {
    const name = [onboarding.first_name, onboarding.middle_name, onboarding.last_name].filter(Boolean).join(" ");
    return (
      <div className="rounded-xl border border-line bg-canvas p-4">
        <div className="flex items-start justify-between gap-4">
          <dl className="grid gap-1 text-sm">
            <div><dt className="inline text-muted">Name: </dt><dd className="inline font-medium">{name}</dd></div>
            <div><dt className="inline text-muted">Date of birth: </dt><dd className="inline font-medium">{formatDob(onboarding.date_of_birth)}</dd></div>
            <div><dt className="inline text-muted">Gender: </dt><dd className="inline font-medium">{capitalised(onboarding.gender)}</dd></div>
          </dl>
          <Button type="button" variant="secondary" onClick={onEdit}>Edit</Button>
        </div>
        <p className="mt-3 text-[13px] text-muted">
          These must match your BVN record. You can change them until your BVN is verified.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={save} noValidate className="space-y-4 rounded-xl border border-line bg-canvas p-4">
      <p className="text-sm font-medium">Correct your details to match your BVN record</p>
      {error && <Alert tone="danger">{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="First name" value={first} onChange={(e) => setFirst(e.target.value)} error={flag("first_name")} autoComplete="given-name" />
        <Field label="Middle name (optional)" value={middle} onChange={(e) => setMiddle(e.target.value)} autoComplete="additional-name" />
        <Field label="Last name" value={last} onChange={(e) => setLast(e.target.value)} error={flag("last_name")} autoComplete="family-name" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date of birth" type="date" value={dob} onChange={(e) => setDob(e.target.value)} error={flag("date_of_birth")} autoComplete="bday" />
        <SelectField label="Gender" value={gender} onChange={(e) => setGender(e.target.value)} error={flag("gender")}>
          <option value="" disabled>Choose…</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </SelectField>
      </div>
      <div className="flex gap-3">
        <Button type="submit" loading={saving} disabled={!valid}>Save details</Button>
        <Button type="button" variant="secondary" onClick={cancel} disabled={saving}>Cancel</Button>
      </div>
    </form>
  );
}

function Done({ label }: { label: string }) {
  return (
    <p className="flex items-center gap-2 text-sm font-medium text-success-600">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      {label}
    </p>
  );
}

function BusinessStep({ defaultName, onIssued }: { defaultName: string; onIssued: (keys: IssuedKeys) => void }) {
  const [name, setName] = useState(defaultName);
  const [webhook, setWebhook] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const webhookOk = !webhook || /^https:\/\/[^\s]+$/i.test(webhook.trim());

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2 || !webhookOk) return;
    setLoading(true);
    setError(null);
    try {
      const keys = await api<IssuedKeys>("/api/merchant", {
        method: "POST",
        body: { business_name: name.trim(), webhook_url: webhook.trim() || undefined },
      });
      onIssued(keys);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't create your business.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <StepForm onSubmit={submit}>
      {error && <Alert tone="danger">{error}</Alert>}
      <Field label="Business name" value={name} onChange={(e) => setName(e.target.value)} hint="Buyers see this on the checkout page." />
      <Field label="Webhook URL (optional)" type="url" value={webhook} onChange={(e) => setWebhook(e.target.value)}
        placeholder="https://yourshop.com/payverve/webhook"
        error={webhookOk ? null : "Use a public https:// address."}
        hint="Where we tell your server a payment arrived. You can add it later." />
      <Button type="submit" loading={loading} disabled={name.trim().length < 2 || !webhookOk}>Create business &amp; issue keys</Button>
    </StepForm>
  );
}
