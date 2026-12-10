"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, SelectField } from "@/components/ui/field";
import { api, ApiError } from "@/lib/client";
import {
  ageOk, emailOk, normalisePhone, PASSWORD_RULES, passwordCharsOk, passwordOk, phoneOk, usernameOk,
} from "@/lib/validation";

const STEPS = ["Business", "Your details", "Security"] as const;

type Form = {
  business_name: string;
  email_address: string;
  first_name: string;
  last_name: string;
  mobile_number: string;
  date_of_birth: string;
  gender: string;
  username: string;
  password: string;
  confirm: string;
  referral_code: string;
  terms: boolean;
};

const empty: Form = {
  business_name: "", email_address: "", first_name: "", last_name: "", mobile_number: "",
  date_of_birth: "", gender: "", username: "", password: "", confirm: "", referral_code: "", terms: false,
};

type Errors = Partial<Record<keyof Form, string>>;

function validate(step: number, f: Form): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (f.business_name.trim().length < 2) e.business_name = "Enter your registered or trading name.";
    if (!emailOk(f.email_address)) e.email_address = "Enter a valid email address.";
  }
  if (step === 1) {
    if (!f.first_name.trim()) e.first_name = "Required.";
    if (!f.last_name.trim()) e.last_name = "Required.";
    if (!phoneOk(f.mobile_number)) e.mobile_number = "Enter a valid Nigerian mobile number.";
    if (!ageOk(f.date_of_birth)) e.date_of_birth = "You must be 18 or older.";
    if (!f.gender) e.gender = "Select one.";
    if (!usernameOk(f.username)) e.username = "3–30 letters, numbers, dots or underscores.";
  }
  if (step === 2) {
    if (!passwordCharsOk(f.password)) e.password = "Use only letters, numbers and @ $ ! % * ? &.";
    else if (!passwordOk(f.password)) e.password = "Your password doesn't meet every rule yet.";
    if (f.confirm !== f.password) e.confirm = "Passwords don't match.";
    if (!f.terms) e.terms = "Please accept the terms to continue.";
  }
  return e;
}

/** Which step a Flask error belongs to, so we can send the owner back to it. */
function stepForMessage(msg: string): number | null {
  if (/email/i.test(msg)) return 0;
  if (/mobile|username|gender|18 years|name|date/i.test(msg)) return 1;
  if (/password|referral/i.test(msg)) return 2;
  return null;
}

export function SignupForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = <K extends keyof Form>(key: K) => (value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  async function next(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    const found = validate(step, form);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    try {
      const email = form.email_address.trim();
      await api("/api/auth/signup", {
        method: "POST",
        body: {
          business_name: form.business_name.trim(),
          email_address: email,
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          mobile_number: normalisePhone(form.mobile_number),
          date_of_birth: form.date_of_birth,
          gender: form.gender,
          username: form.username.trim().toLowerCase(),
          password: form.password,
          referral_code: form.referral_code.trim() || undefined,
        },
      });
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      const back = stepForMessage(msg);
      if (back !== null && back !== step) setStep(back);
      setServerError(msg);
      setLoading(false);
    }
  }

  const rules = PASSWORD_RULES.map((r) => ({ ...r, ok: r.test(form.password) }));
  const strength = rules.filter((r) => r.ok).length;

  return (
    <>
      <p className="text-sm font-semibold text-brand-600">Step {step + 1} of {STEPS.length}</p>
      <h1 className="mt-1 text-[28px] font-bold tracking-tight">
        {step === 0 && "Create your business account"}
        {step === 1 && "Tell us about you"}
        {step === 2 && "Secure your account"}
      </h1>
      <p className="mt-2 text-muted">
        {step === 0 && "Start accepting payments in minutes. No setup fees."}
        {step === 1 && "As the account owner, we need these to verify your identity."}
        {step === 2 && "You'll use this password to sign in to the dashboard."}
      </p>

      <ol className="mt-7 grid grid-cols-3 gap-2" aria-label="Signup progress">
        {STEPS.map((label, i) => (
          <li key={label}>
            <div className={`h-1.5 rounded-full transition-colors ${i <= step ? "bg-brand-600" : "bg-line"}`} />
            <p className={`mt-2 text-xs font-medium ${i === step ? "text-ink" : "text-muted"}`} aria-current={i === step ? "step" : undefined}>
              {label}
            </p>
          </li>
        ))}
      </ol>

      <form onSubmit={next} className="mt-7 space-y-5" noValidate>
        {serverError && <Alert tone="danger">{serverError}</Alert>}

        {step === 0 && (
          <div key="s0" className="animate-fade-up space-y-5">
            <Field label="Business name" autoFocus value={form.business_name} error={errors.business_name}
              onChange={(e) => set("business_name")(e.target.value)} placeholder="e.g. Kebi Stores" autoComplete="organization" />
            <Field label="Work email" type="email" value={form.email_address} error={errors.email_address}
              onChange={(e) => set("email_address")(e.target.value)} placeholder="you@business.com" autoComplete="email"
              hint="We'll send a 6-digit code to verify it." />
          </div>
        )}

        {step === 1 && (
          <div key="s1" className="animate-fade-up space-y-5">
            <Alert tone="info">Use your legal name exactly as it appears on your BVN. We check it when you verify your identity.</Alert>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="First name" autoFocus value={form.first_name} error={errors.first_name}
                onChange={(e) => set("first_name")(e.target.value)} autoComplete="given-name" />
              <Field label="Last name" value={form.last_name} error={errors.last_name}
                onChange={(e) => set("last_name")(e.target.value)} autoComplete="family-name" />
            </div>
            <Field label="Mobile number" type="tel" inputMode="tel" value={form.mobile_number} error={errors.mobile_number}
              onChange={(e) => set("mobile_number")(e.target.value)} placeholder="0803 123 4567" autoComplete="tel" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Date of birth" type="date" value={form.date_of_birth} error={errors.date_of_birth}
                onChange={(e) => set("date_of_birth")(e.target.value)} autoComplete="bday" />
              <SelectField label="Gender" value={form.gender} error={errors.gender}
                onChange={(e) => set("gender")(e.target.value)}>
                <option value="" disabled>Select</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </SelectField>
            </div>
            <Field label="Username" value={form.username} error={errors.username}
              onChange={(e) => set("username")(e.target.value)} placeholder="kebistores" autoComplete="username"
              hint="Lowercase. Used to identify your PayVerve account." />
          </div>
        )}

        {step === 2 && (
          <div key="s2" className="animate-fade-up space-y-5">
            <Field label="Password" type="password" autoFocus value={form.password} error={errors.password}
              onChange={(e) => set("password")(e.target.value)} autoComplete="new-password" />
            <div>
              <div className="grid grid-cols-5 gap-1.5" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className={`h-1 rounded-full ${i < strength ? (strength < 3 ? "bg-warning-600" : strength < 5 ? "bg-brand-500" : "bg-success-600") : "bg-line"}`} />
                ))}
              </div>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px]">
                {rules.map((r) => (
                  <li key={r.id} className={`flex items-center gap-1.5 ${r.ok ? "text-success-600" : "text-muted"}`}>
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      {r.ok ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <circle cx="12" cy="12" r="7" />}
                    </svg>
                    {r.label}
                  </li>
                ))}
              </ul>
            </div>
            <Field label="Confirm password" type="password" value={form.confirm} error={errors.confirm}
              onChange={(e) => set("confirm")(e.target.value)} autoComplete="new-password" />
            <Field label="Referral code (optional)" value={form.referral_code}
              onChange={(e) => set("referral_code")(e.target.value)} />
            <div>
              <label className="flex items-start gap-3 text-sm text-muted">
                <input type="checkbox" checked={form.terms} onChange={(e) => set("terms")(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-line accent-brand-600" />
                <span>
                  I agree to PayVerve&apos;s <a href="#" className="font-medium text-brand-700 hover:underline">Terms of Service</a> and{" "}
                  <a href="#" className="font-medium text-brand-700 hover:underline">Privacy Policy</a>, and confirm I&apos;m authorised to open this account for the business.
                </span>
              </label>
              {errors.terms && <p className="mt-1.5 text-[13px] text-danger-600">{errors.terms}</p>}
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-1">
          {step > 0 && (
            <Button type="button" variant="secondary" size="lg" onClick={() => { setStep(step - 1); setServerError(null); }} disabled={loading}>
              Back
            </Button>
          )}
          <Button type="submit" size="lg" className="flex-1" loading={loading}>
            {step < STEPS.length - 1 ? "Continue" : "Create account"}
          </Button>
        </div>

        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-700 hover:underline">Sign in</Link>
        </p>
      </form>
    </>
  );
}
