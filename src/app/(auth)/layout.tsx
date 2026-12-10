import Link from "next/link";
import { Logo } from "@/components/ui/logo";

const points = [
  { title: "Paid by bank transfer", body: "Buyers pay from any Nigerian bank app. No cards, no chargebacks." },
  { title: "Settled to your wallet", body: "Every payment lands in your PayVerve NGN wallet the moment it clears." },
  { title: "Built for developers", body: "Clean REST API, signed webhooks and a hosted checkout in minutes." },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 p-12 text-white lg:flex lg:flex-col">
        <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-24 h-[28rem] w-[28rem] rounded-full bg-brand-400/30 blur-3xl" />

        <Logo light />

        <div className="relative mt-auto max-w-md">
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Collect payments.<br />Grow your business.
          </h1>
          <p className="mt-4 text-brand-100">
            Open a PayVerve business account and start accepting transfers on your website or app today.
          </p>

          <ul className="mt-10 space-y-5">
            {points.map((p) => (
              <li key={p.title} className="flex gap-3.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                </span>
                <div>
                  <p className="font-semibold">{p.title}</p>
                  <p className="text-sm text-brand-100">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-12 rounded-2xl bg-brand-950/50 p-5 font-mono text-[12.5px] leading-relaxed text-brand-100 ring-1 ring-white/10 backdrop-blur">
            <p><span className="text-brand-300">POST</span> /charges</p>
            <p className="mt-1 text-white/90">{"{ "}<span className="text-brand-200">&quot;amount&quot;</span>: 25000, <span className="text-brand-200">&quot;reference&quot;</span>: &quot;order_1042&quot;{" }"}</p>
            <p className="mt-3 text-emerald-300">→ 201 · checkout_url ready</p>
          </div>
        </div>

        <p className="relative mt-10 flex flex-wrap gap-x-4 gap-y-1 text-xs text-brand-200">
          <span>© PayVerve. All rights reserved.</span>
          <Link href="/terms" className="hover:text-white">Terms</Link>
          <Link href="/privacy" className="hover:text-white">Privacy</Link>
        </p>
      </aside>

      <main className="flex flex-col bg-white">
        <div className="flex items-center justify-between px-6 py-5 lg:hidden">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-[30rem] animate-fade-up">{children}</div>
        </div>
        <p className="flex justify-center gap-4 px-6 pb-6 text-xs text-muted lg:hidden">
          <Link href="/terms" className="hover:text-ink">Terms</Link>
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
        </p>
      </main>
    </div>
  );
}
