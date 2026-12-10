"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useDashboard } from "@/components/dashboard/context";
import { PinConfirm } from "@/components/dashboard/pin-confirm";
import { SecretsReveal, type RevealedSecret } from "@/components/dashboard/secrets-reveal";
import { PageHeader } from "@/components/dashboard/shell";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardHeader } from "@/components/ui/card";
import { CopyButton, KeyField } from "@/components/ui/copy";
import { Field } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { api, ApiError } from "@/lib/client";
import type { Merchant } from "@/lib/types";
import { Quickstart } from "./quickstart";
import { WebhookGuide } from "./webhook-guide";

type Action =
  | { kind: "roll-secret" }
  | { kind: "roll-webhook-secret" }
  | { kind: "save-webhook"; url: string | null };

export function ApiSettings() {
  const { onboarding } = useDashboard();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [missing, setMissing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [revealed, setRevealed] = useState<{ title: string; secrets: RevealedSecret[] } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setMerchant(await api<Merchant>("/api/merchant"));
      setMissing(false);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) setMissing(true);
      else setLoadError(e instanceof Error ? e.message : "Couldn't load your settings.");
    }
  }, []);

  useEffect(() => {
    api<Merchant>("/api/merchant")
      .then(setMerchant)
      .catch((e) => {
        if (e instanceof ApiError && e.status === 404) setMissing(true);
        else setLoadError(e instanceof Error ? e.message : "Couldn't load your settings.");
      });
  }, []);

  // Arriving at #webhooks or #quickstart from elsewhere: scroll once loaded.
  useEffect(() => {
    if (merchant && window.location.hash) {
      document.querySelector(window.location.hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [merchant]);

  async function run(pin: string) {
    if (!action) return;
    if (action.kind === "roll-secret") {
      const data = await api<{ secret_key: string }>("/api/merchant/secret-key", { method: "POST", body: { transaction_pin: pin } });
      setRevealed({ title: "New secret key issued", secrets: [{ label: "Secret key", value: data.secret_key }] });
      setNotice("Your previous secret key has stopped working. Update your server with the new one.");
    } else if (action.kind === "roll-webhook-secret") {
      const data = await api<{ webhook_secret: string }>("/api/merchant/webhook-secret", { method: "POST", body: { transaction_pin: pin } });
      setRevealed({ title: "New webhook secret issued", secrets: [{ label: "Webhook secret", value: data.webhook_secret }] });
      setNotice("Webhooks, including queued retries, are now signed with the new secret.");
    } else {
      const data = await api<{ webhook_url: string | null; webhook_secret?: string }>("/api/merchant/webhook", {
        method: "PUT", body: { transaction_pin: pin, webhook_url: action.url },
      });
      if (data.webhook_secret) {
        setRevealed({ title: "Webhook secret issued", secrets: [{ label: "Webhook secret", value: data.webhook_secret }] });
      }
      setNotice(data.webhook_url ? "Webhook URL saved. We'll post charge.paid events there." : "Webhooks are off. Confirm payments by calling GET /charges/{reference}.");
    }
    setAction(null);
    await load();
  }

  if (loadError) return <><PageHeader title="API & Webhooks" /><Alert tone="danger">{loadError}</Alert></>;

  if (missing) {
    const pinNeeded = onboarding && !onboarding.transaction_pin_set;
    return (
      <>
        <PageHeader title="API & Webhooks" subtitle="Your keys and webhook settings live here." />
        <Card className="p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="8" cy="15" r="4" /><path d="M11 12l8-8M16 7l2 2M14 9l2 2" /></svg>
          </div>
          <h2 className="mt-4 text-lg font-semibold">No API keys yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            Create your business to get a public key, a secret key and a webhook signing secret.
            {pinNeeded ? " You'll set a transaction PIN first; it protects these keys." : ""}
          </p>
          <Link href="/dashboard/setup" className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700">Finish setup</Link>
        </Card>
      </>
    );
  }

  if (!merchant) return <div className="flex justify-center py-24 text-brand-600"><Spinner className="h-8 w-8" /></div>;

  const live = merchant.public_key.startsWith("pk_live");

  return (
    <>
      <PageHeader
        title="API & Webhooks"
        subtitle={<>Connect <span className="font-semibold text-ink">{merchant.business_name}</span> to PayVerve.</>}
        action={<Badge tone={live ? "success" : "warning"}>{live ? "Live mode" : "Test mode"}</Badge>}
      />

      <div className="space-y-6">
        {notice && <Alert tone="success">{notice}</Alert>}

        <Card>
          <CardHeader title="API keys" description="Your server authenticates with the secret key. Never put it in a browser or mobile app." />
          <div className="space-y-6 p-6">
            <KeyField label="Public key" value={merchant.public_key} note="Safe to share" />

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-sm font-medium">Secret key</span>
                <span className="text-xs text-muted">Shown once when issued</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex min-w-0 flex-1 basis-full items-center gap-2 rounded-xl border border-line bg-canvas px-3.5 py-2.5 sm:basis-auto">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                  <code className="truncate font-mono text-[13px] text-muted">{live ? "sk_live_" : "sk_test_"}••••••••••••••••••••{merchant.secret_key_preview.replace("...", "")}</code>
                </div>
                <Button variant="secondary" onClick={() => setAction({ kind: "roll-secret" })}>Roll secret key</Button>
              </div>
              <p className="mt-2 text-[13px] text-muted">Lost it or think it leaked? Rolling issues a new key and the old one stops working immediately.</p>
            </div>
          </div>
        </Card>

        <WebhookCard key={merchant.webhook_url ?? "off"} merchant={merchant}
          onSave={(url) => setAction({ kind: "save-webhook", url })}
          onRoll={() => setAction({ kind: "roll-webhook-secret" })} />

        <WebhookGuide configured={merchant.webhook_configured} />

        <Card>
          <CardHeader title="Business & settlement" description="Where buyers' payments land." />
          <dl className="grid gap-6 p-6 sm:grid-cols-3">
            <Detail label="Business name" value={merchant.business_name} />
            <Detail label="Merchant ID" value={merchant.merchant_id} mono copy />
            <Detail label="Settlement account"
              value={merchant.settlement_account_number ? `${merchant.settlement_account_number} · ${merchant.settlement_bank}` : "Pending identity verification"}
              muted={!merchant.settlement_account_number} />
          </dl>
          {!merchant.settlement_account_number && (
            <div className="px-6 pb-6">
              <Alert tone="warning" title="Checkout can't take bank transfers yet">
                Finish identity verification to get the account number buyers pay into. <Link href="/dashboard/setup" className="font-semibold underline">Go to setup</Link>
              </Alert>
            </div>
          )}
        </Card>

        <div id="quickstart" className="scroll-mt-24"><Quickstart /></div>
      </div>

      <PinConfirm
        open={action !== null}
        onClose={() => setAction(null)}
        onConfirm={run}
        danger={action?.kind === "roll-secret"}
        title={action?.kind === "roll-secret" ? "Roll secret key?" : action?.kind === "roll-webhook-secret" ? "Roll webhook secret?" : action?.kind === "save-webhook" && action.url === null ? "Turn off webhooks?" : "Save webhook URL?"}
        description={
          action?.kind === "roll-secret" ? "Your current secret key stops working the moment you confirm. Any server still using it will be refused until you update it."
            : action?.kind === "roll-webhook-secret" ? "Webhooks will be signed with a new secret straight away, including retries already queued."
              : action?.kind === "save-webhook" && action.url ? <>We&apos;ll post payment events to <span className="break-all font-medium text-ink">{action.url}</span>.</>
                : "Your server will no longer be told when a charge is paid. You can still check charges with GET /charges/{reference}."
        }
        confirmLabel={action?.kind === "roll-secret" ? "Roll key" : action?.kind === "roll-webhook-secret" ? "Roll secret" : "Confirm"}
      />

      <SecretsReveal open={revealed !== null} title={revealed?.title ?? ""} secrets={revealed?.secrets ?? []} onDone={() => setRevealed(null)} />
    </>
  );
}

function WebhookCard({ merchant, onSave, onRoll }: { merchant: Merchant; onSave: (url: string | null) => void; onRoll: () => void }) {
  // Keyed on the saved URL by the parent, so a save resets this field.
  const [url, setUrl] = useState(merchant.webhook_url ?? "");

  const trimmed = url.trim();
  const valid = /^https:\/\/[^\s/$.?#][^\s]*$/i.test(trimmed);
  const changed = trimmed !== (merchant.webhook_url ?? "");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (valid && changed) onSave(trimmed);
  }

  return (
    <Card>
      <div id="webhooks" className="scroll-mt-24" />
      <CardHeader title="Webhooks"
        description={<>We POST a signed charge.paid event to your server the moment a buyer pays.{" "}
          <a href="#webhook-guide" className="font-semibold text-brand-700 hover:underline">How do I get a webhook URL?</a></>}
        action={merchant.webhook_configured ? <Badge tone="success">Active</Badge> : <Badge>Off</Badge>} />
      <div className="space-y-6 p-6">
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <Field className="flex-1" label="Endpoint URL" type="url" value={url} onChange={(e) => setUrl(e.target.value)}
            placeholder="https://yourshop.com/payverve/webhook"
            error={trimmed && !valid ? "Use a public https:// address." : null}
            hint="Must be public HTTPS. Respond with 2xx within 15 seconds; failed deliveries are retried." />
          <div className="flex gap-2 sm:pt-7">
            <Button type="submit" disabled={!valid || !changed}>Save</Button>
            {merchant.webhook_url && <Button type="button" variant="ghost" onClick={() => onSave(null)}>Turn off</Button>}
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-canvas p-4">
          <div className="min-w-0">
            <p className="text-sm font-medium">Signing secret</p>
            <p className="mt-0.5 text-[13px] text-muted">Check <code className="rounded bg-white px-1 py-0.5 font-mono text-[12px] ring-1 ring-line">X-Payverve-Signature</code> (HMAC-SHA256 of the raw body) on every request.</p>
          </div>
          <Button variant="secondary" size="sm" onClick={onRoll} disabled={!merchant.webhook_configured}>Roll secret</Button>
        </div>

        <div>
          <p className="text-sm font-medium">Events</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 font-mono text-[12.5px]"><span className="h-1.5 w-1.5 rounded-full bg-success-600" />charge.paid</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

function Detail({ label, value, mono, copy, muted }: { label: string; value: string; mono?: boolean; copy?: boolean; muted?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={`mt-1 flex items-center gap-2 ${muted ? "text-muted" : "font-semibold"}`}>
        <span className={`truncate ${mono ? "font-mono text-[13px]" : ""}`}>{value}</span>
        {copy && <CopyButton value={value} label="" className="!px-2" />}
      </dd>
    </div>
  );
}
