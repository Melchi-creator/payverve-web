"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CodeInput } from "@/components/ui/code-input";
import { Field } from "@/components/ui/field";
import { api, ApiError } from "@/lib/client";
import { emailOk } from "@/lib/validation";

const COOLDOWN = 60;

export function VerifyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(COOLDOWN);
  // Remounts the boxes after a failed attempt: cleared, first box focused.
  const [attempt, setAttempt] = useState(0);
  const sentOnLoad = useRef(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  // Arriving from sign-in with an unverified email: the old code may be long
  // gone, so send a fresh one straight away.
  useEffect(() => {
    if (params.get("resend") === "1" && emailOk(email) && !sentOnLoad.current) {
      sentOnLoad.current = true;
      void resend();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function resend() {
    setError(null);
    setInfo(null);
    try {
      await api("/api/auth/resend", { method: "POST", body: { email_address: email.trim() } });
      setInfo(`We sent a new code to ${email.trim()}.`);
      setWait(COOLDOWN);
      setCode("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't send a new code.");
    }
  }

  async function submit(e?: FormEvent, entered = code) {
    e?.preventDefault();
    if (entered.length !== 6 || loading) return;
    setError(null);
    setLoading(true);
    try {
      await api("/api/auth/verify", { method: "POST", body: { email_address: email.trim(), verification_code: entered } });
      router.replace(`/login?verified=1&email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "That code didn't work. Try again.");
      setCode("");
      setAttempt((a) => a + 1);
      setLoading(false);
    }
  }


  const knownEmail = Boolean(params.get("email"));

  return (
    <>
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-8 ring-brand-50/50">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3.5 7l8.5 6 8.5-6" />
        </svg>
      </div>
      <h1 className="mt-6 text-[28px] font-bold tracking-tight">Check your email</h1>
      <p className="mt-2 text-muted">
        {knownEmail ? (<>Enter the 6-digit code we sent to <span className="font-semibold text-ink">{email}</span>. It expires in 15 minutes.</>) : "Enter your email and the 6-digit code we sent you."}
      </p>

      <form onSubmit={submit} className="mt-8 space-y-6">
        {error && <Alert tone="danger">{error}</Alert>}
        {info && !error && <Alert tone="success">{info}</Alert>}

        {!knownEmail && (
          <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        )}

        <CodeInput key={attempt} length={6} value={code} onChange={(v) => { setCode(v); if (v.length === 6 && emailOk(email)) void submit(undefined, v); }} autoFocus label="Verification code" invalid={Boolean(error)} />

        <Button type="submit" size="lg" className="w-full" loading={loading} disabled={code.length !== 6 || !emailOk(email)}>
          Verify email
        </Button>

        <p className="text-center text-sm text-muted">
          Didn&apos;t get it? Check spam, or{" "}
          {wait > 0 ? (
            <span className="font-medium tabular-nums">resend in {wait}s</span>
          ) : (
            <button type="button" onClick={resend} disabled={!emailOk(email)} className="font-semibold text-brand-700 hover:underline disabled:text-muted">
              resend code
            </button>
          )}
        </p>
        <p className="text-center text-sm">
          <Link href="/signup" className="text-muted hover:text-ink">Wrong email? Start again</Link>
        </p>
      </form>
    </>
  );
}
