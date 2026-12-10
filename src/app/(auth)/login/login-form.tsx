"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { api, ApiError } from "@/lib/client";

/** Only ever return to a page on this site. */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const verified = params.get("verified") === "1";
  const expired = params.get("expired") === "1";
  const reset = params.get("reset") === "1";

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api("/api/auth/login", { method: "POST", body: { email_address: email.trim(), password } });
      router.replace(safeNext(params.get("next")));
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 403 && /not verified/i.test(err.message)) {
        router.push(`/verify-email?email=${encodeURIComponent(email.trim())}&resend=1`);
        return;
      }
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
      {verified && <Alert tone="success" title="Email verified">Sign in to finish setting up your business.</Alert>}
      {reset && <Alert tone="success" title="Password changed">Sign in with your new password.</Alert>}
      {expired && !verified && !reset && <Alert tone="info">Your session ended. Please sign in again.</Alert>}
      {error && <Alert tone="danger">{error}</Alert>}

      <Field label="Work email" type="email" autoComplete="email" required value={email}
        onChange={(e) => setEmail(e.target.value)} placeholder="you@business.com" />
      <div>
        <Field label="Password" type="password" autoComplete="current-password" required value={password}
          onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
        <div className="mt-2 text-right">
          <Link href={email.trim() ? `/forgot-password?email=${encodeURIComponent(email.trim())}` : "/forgot-password"}
            className="text-sm font-semibold text-brand-700 hover:underline">
            Forgot password?
          </Link>
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" loading={loading} disabled={!email || !password}>
        Sign in
      </Button>

      <p className="text-center text-sm text-muted">
        New to PayVerve Business?{" "}
        <Link href="/signup" className="font-semibold text-brand-700 hover:underline">Create an account</Link>
      </p>
    </form>
  );
}
