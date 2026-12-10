/** Mirrors the Flask rules so people see problems before they submit. */

export const PASSWORD_RULES = [
  { id: "len", label: "8+ characters", test: (p: string) => p.length >= 8 },
  { id: "upper", label: "An uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { id: "lower", label: "A lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { id: "digit", label: "A number", test: (p: string) => /\d/.test(p) },
  { id: "special", label: "One of @ $ ! % * ? &", test: (p: string) => /[@$!%*?&]/.test(p) },
] as const;

// Flask accepts only these characters at all, so anything else is refused.
export const passwordCharsOk = (p: string) => /^[A-Za-z\d@$!%*?&]*$/.test(p);

export const passwordOk = (p: string) =>
  PASSWORD_RULES.every((r) => r.test(p)) && passwordCharsOk(p);

export const emailOk = (e: string) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(e.trim());

/** Nigerian numbers: 0803…, 803…, or +234 803… */
export function normalisePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("234")) return "0" + digits.slice(3);
  if (digits.length === 10) return "0" + digits;
  return digits;
}
export const phoneOk = (raw: string) => /^0[789][01]\d{8}$/.test(normalisePhone(raw));

export function ageOk(dob: string) {
  if (!dob) return false;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age >= 18 && age < 120;
}

export const usernameOk = (u: string) => /^[a-zA-Z0-9_.]{3,30}$/.test(u.trim());
