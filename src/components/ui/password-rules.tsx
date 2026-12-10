import { PASSWORD_RULES } from "@/lib/validation";

/** Strength bar and live checklist of the password rules Flask enforces. */
export function PasswordRules({ password }: { password: string }) {
  const rules = PASSWORD_RULES.map((r) => ({ ...r, ok: r.test(password) }));
  const strength = rules.filter((r) => r.ok).length;
  return (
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
  );
}
