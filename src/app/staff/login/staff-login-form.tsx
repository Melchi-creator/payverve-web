"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { api, ApiError } from "@/lib/client";

function safeNext(next: string | null) {
  return next && next.startsWith("/staff") && !next.startsWith("//") ? next : "/staff";
}

export function StaffLoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api("/api/staff/login", { method: "POST", body: { email_address: email.trim(), password } });
      router.replace(safeNext(params.get("next")));
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
      {params.get("expired") === "1" && <Alert tone="info">Your staff session ended. Please sign in again.</Alert>}
      {error && <Alert tone="danger">{error}</Alert>}
      <Field label="Staff email" type="email" autoComplete="username" required value={email}
        onChange={(e) => setEmail(e.target.value)} />
      <Field label="Password" type="password" autoComplete="current-password" required value={password}
        onChange={(e) => setPassword(e.target.value)} />
      <Button type="submit" size="lg" className="w-full" loading={loading} disabled={!email.trim() || !password}>
        Sign in
      </Button>
    </form>
  );
}
