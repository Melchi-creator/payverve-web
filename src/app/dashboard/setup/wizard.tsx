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
import { Field, TextArea } from "@/components/ui/field";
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

  const startsWithZero = pin.startsWith("0");
  const mismatch = confirm.length === 4 && confirm !== pin;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pin.length !== 4 || confirm !== pin || startsWithZero) return;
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
        <CodeInput length={4} value={pin} onChange={setPin} secret autoFocus label="New PIN" invalid={startsWithZero} />
        <p className={`mt-2 text-[13px] ${startsWithZero ? "text-danger-600" : "text-muted"}`}>
          Can&apos;t start with 0. Avoid easy ones like 1234 or your birth year.
        </p>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium">Confirm PIN</p>
        <CodeInput length={4} value={confirm} onChange={setConfirm} secret label="Confirm PIN" invalid={mismatch} />
        {mismatch && <p className="mt-2 text-[13px] text-danger-600">PINs don&apos;t match.</p>}
      </div>
      <Button type="submit" loading={loading} disabled={pin.length !== 4 || confirm !== pin || startsWithZero}>Save PIN</Button>
    </StepForm>
  );
}

function KycStep({ onboarding, onDone }: { onboarding: Onboarding; onDone: () => Promise<void> }) {
  const { kyc } = onboarding;
  const [bvn, setBvn] = useState("");
  const [nin, setNin] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const need = { bvn: !kyc.bvn_present, nin: !kyc.nin_present, address: !kyc.address_present };
  const valid =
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
      await onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn't verify those details.");
      await onDone(); // some fields may have been saved even if one failed
      setLoading(false);
    }
  }

  const digits = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) =>
    set(e.target.value.replace(/\D/g, "").slice(0, 11));

  return (
    <StepForm onSubmit={submit}>
      {error && <Alert tone="danger">{error}</Alert>}
      <Alert tone="info">
        We check your name and date of birth against your BVN. Your BVN and NIN are encrypted and never shown in full again.
      </Alert>
      {need.bvn ? (
        <Field label="Bank Verification Number (BVN)" inputMode="numeric" value={bvn} onChange={digits(setBvn)}
          placeholder="11 digits" hint="Dial *565*0# on your registered line to get it." autoComplete="off" />
      ) : <Done label="BVN verified" />}
      {need.nin ? (
        <Field label="National Identification Number (NIN)" inputMode="numeric" value={nin} onChange={digits(setNin)}
          placeholder="11 digits" autoComplete="off" />
      ) : <Done label="NIN added" />}
      {need.address ? (
        <TextArea label="Residential address" value={address} onChange={(e) => setAddress(e.target.value)}
          placeholder="House number, street, city, state" autoComplete="street-address" />
      ) : <Done label="Address added" />}
      <Button type="submit" loading={loading} disabled={!valid}>Verify identity</Button>
    </StepForm>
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
