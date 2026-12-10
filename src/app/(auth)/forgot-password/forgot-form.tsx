"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CodeInput } from "@/components/ui/code-input";
import { Field } from "@/components/ui/field";
import { PasswordRules } from "@/components/ui/password-rules";
import { api, ApiError } from "@/lib/client";
import { emailOk, passwordCharsOk, passwordOk } from "@/lib/validation";

const COOLDOWN = 60;

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-8 ring-brand-50/50">
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </div>
  );
}

/**
 * Two steps on one page, so the email typed in the first is still there for
 * "resend code" and the reset itself in the second: ask for the email, then
 * send the email, the emailed code and the new password together.
 */
export function ForgotForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [stage, setStage] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(0);
  const [touched, setTouched] = useState(false);
  // Remounts the code boxes after a failed attempt: cleared, first box focused.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  async function send() {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await api("/api/auth/forgot", { method: "POST", body: { email_address: email.trim() } });
      setWait(COOLDOWN);
      setCode("");
      setAttempt((a) => a + 1);
      if (stage === "reset") setInfo(`We sent a new code to ${email.trim()}. Use the newest one.`);
      else setTouched(false);
      setStage("reset");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't send a code. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function submitEmail(e: FormEvent) {
    e.preventDefault();
    if (emailOk(email) && !loading) void send();
  }

  const mismatch = confirm.length > 0 && confirm !== password;
  const ready = code.length === 6 && passwordOk(password) && password === confirm;

  async function submitReset(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!ready || loading) return;
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await api("/api/auth/reset", { method: "POST", body: { email_address: email.trim(), verification_code: code, password } });
      router.replace(`/login?reset=1&email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't change your password. Please try again.");
      setCode("");
      setAttempt((a) => a + 1);
      setLoading(false);
    }
  }

  if (stage === "email") {
    return (
      <>
        <Icon><rect x="4" y="10" width="16" height="10" rx="2.5" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /><path d="M12 14v2" /></Icon>
        <h1 className="mt-6 text-[28px] font-bold tracking-tight">Forgot your password?</h1>
        <p className="mt-2 text-muted">Enter the email you signed up with and we&apos;ll send you a code to set a new one.</p>

        <form onSubmit={submitEmail} className="mt-8 space-y-5" noValidate>
          {error && <Alert tone="danger">{error}</Alert>}
          <Field label="Work email" type="email" autoComplete="email" autoFocus required value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@business.com"
            error={email && !emailOk(email) && touched ? "Enter a valid email address." : null}
            onBlur={() => setTouched(true)} />
          <Button type="submit" size="lg" className="w-full" loading={loading} disabled={!emailOk(email)}>
            Send reset code
          </Button>
          <p className="text-center text-sm text-muted">
            Remembered it?{" "}
            <Link href="/login" className="font-semibold text-brand-700 hover:underline">Back to sign in</Link>
          </p>
        </form>
      </>
    );
  }

  return (
    <>
      <Icon><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3.5 7l8.5 6 8.5-6" /></Icon>
      <h1 className="mt-6 text-[28px] font-bold tracking-tight">Set a new password</h1>
      <p className="mt-2 text-muted">
        If <span className="font-semibold text-ink">{email.trim()}</span> has a PayVerve account, we&apos;ve emailed it a
        6-digit code. It expires in 15 minutes.
      </p>

      <form onSubmit={submitReset} className="mt-8 space-y-6" noValidate>
        {error && <Alert tone="danger">{error}</Alert>}
        {info && !error && <Alert tone="success">{info}</Alert>}

        <CodeInput key={attempt} length={6} value={code} onChange={setCode} autoFocus label="Reset code" invalid={Boolean(error)} />

        <div className="space-y-5">
          <Field label="New password" type="password" autoComplete="new-password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={password && !passwordCharsOk(password) ? "Use only letters, numbers and @ $ ! % * ? &" : touched && !passwordOk(password) ? "Your password doesn't meet every rule yet." : null} />
          <PasswordRules password={password} />
          <Field label="Confirm new password" type="password" autoComplete="new-password" value={confirm}
            onChange={(e) => setConfirm(e.target.value)} error={mismatch ? "The passwords don't match." : null} />
        </div>

        <Button type="submit" size="lg" className="w-full" loading={loading} disabled={!ready}>
          Change password
        </Button>

        <p className="text-center text-sm text-muted">
          Didn&apos;t get it? Check spam, or{" "}
          {wait > 0 ? (
            <span className="font-medium tabular-nums">resend in {wait}s</span>
          ) : (
            <button type="button" onClick={() => void send()} disabled={loading} className="font-semibold text-brand-700 hover:underline disabled:text-muted">
              resend code
            </button>
          )}
        </p>
        <p className="text-center text-sm">
          <button type="button" onClick={() => { setStage("email"); setError(null); setInfo(null); setTouched(false); }} className="text-muted hover:text-ink">
            Use a different email
          </button>
        </p>
      </form>
    </>
  );
}
