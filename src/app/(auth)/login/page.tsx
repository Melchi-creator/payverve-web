import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-[28px] font-bold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-muted">Sign in to manage payments, API keys and webhooks.</p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </>
  );
}
