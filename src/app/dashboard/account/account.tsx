"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/dashboard/shell";
import { useDashboard } from "@/components/dashboard/context";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardHeader } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { PasswordRules } from "@/components/ui/password-rules";
import { api, ApiError } from "@/lib/client";
import { passwordCharsOk, passwordOk } from "@/lib/validation";

function Row({ label, value, action }: { label: string; value: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-[13px] text-muted">{label}</p>
        <div className="mt-0.5 break-words font-medium">{value}</div>
      </div>
      {action}
    </div>
  );
}

export function Account() {
  const { onboarding } = useDashboard();

  return (
    <>
      <PageHeader title="Account & security" subtitle="Your sign-in details and how your account is protected." />

      <div className="space-y-6">
        <Card>
          <CardHeader title="Profile" description="The account owner's sign-in details." />
          <div className="divide-y divide-line p-6">
            <Row label="Name" value={onboarding ? `${onboarding.first_name} ${onboarding.last_name}` : "…"} />
            <Row label="Email" value={onboarding?.email_address ?? "…"}
              action={onboarding?.email_verified ? <Badge tone="success">Verified</Badge> : null} />
            <Row label="Transaction PIN"
              value={onboarding?.transaction_pin_set ? "Set" : "Not set yet"}
              action={onboarding && !onboarding.transaction_pin_set
                ? <Link href="/dashboard/setup" className="text-sm font-semibold text-brand-700 hover:underline">Create PIN</Link>
                : null} />
          </div>
          <p className="border-t border-line px-6 py-4 text-[13px] text-muted">
            To change your name or email, contact{" "}
            <a href="mailto:help@payverve.com" className="font-medium text-brand-700 hover:underline">help@payverve.com</a>.
          </p>
        </Card>

        <ChangePassword />
      </div>
    </>
  );
}

function ChangePassword() {
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  // Remounts the fields after a change so the browser's "show password"
  // toggles and autofill state reset along with the values.
  const [round, setRound] = useState(0);

  const mismatch = confirm.length > 0 && confirm !== password;
  const same = password.length > 0 && password === current;
  const ready = current.length > 0 && passwordOk(password) && password === confirm && !same;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!ready || loading) return;
    setError(null);
    setDone(false);
    setLoading(true);
    try {
      await api("/api/account/password", { method: "POST", body: { old_password: current, password } });
      setCurrent("");
      setPassword("");
      setConfirm("");
      setTouched(false);
      setRound((r) => r + 1);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't change your password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const newError = password && !passwordCharsOk(password)
    ? "Use only letters, numbers and @ $ ! % * ? &"
    : same
      ? "Choose a password that's different from your current one."
      : touched && password && !passwordOk(password)
        ? "Your password doesn't meet every rule yet."
        : null;

  return (
    <Card>
      <CardHeader title="Change password" description="You'll stay signed in here. Use the new password next time you sign in, on the web or the app." />
      <form key={round} onSubmit={submit} className="max-w-xl space-y-5 p-6" noValidate>
        {done && <Alert tone="success" title="Password changed">Use your new password the next time you sign in.</Alert>}
        {error && <Alert tone="danger">{error}</Alert>}

        <div>
          <Field label="Current password" type="password" autoComplete="current-password" value={current}
            onChange={(e) => { setCurrent(e.target.value); setDone(false); }}
            error={touched && !current ? "Enter your current password." : null} />
          <div className="mt-2 text-right">
            <Link href="/forgot-password" className="text-sm font-semibold text-brand-700 hover:underline">Forgot it?</Link>
          </div>
        </div>

        <Field label="New password" type="password" autoComplete="new-password" value={password}
          onChange={(e) => { setPassword(e.target.value); setDone(false); }} error={newError} />
        <PasswordRules password={password} />
        <Field label="Confirm new password" type="password" autoComplete="new-password" value={confirm}
          onChange={(e) => setConfirm(e.target.value)} error={mismatch ? "The passwords don't match." : null} />

        <Button type="submit" loading={loading} disabled={!ready}>Change password</Button>
      </form>
    </Card>
  );
}
