import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/ui/logo";
import { StaffLoginForm } from "./staff-login-form";

export const metadata: Metadata = { title: "Staff sign in" };

export default function StaffLoginPage() {
  return (
    <div className="mx-auto max-w-sm pt-8 sm:pt-16">
      <Logo sub={false} />
      <h1 className="mt-8 text-[26px] font-bold tracking-tight">Staff sign in</h1>
      <p className="mt-2 text-sm text-muted">
        For PayVerve staff only. Business owners sign in at the{" "}
        <a href="/login" className="font-semibold text-brand-700 hover:underline">business sign-in page</a>.
      </p>
      <Suspense>
        <StaffLoginForm />
      </Suspense>
    </div>
  );
}
