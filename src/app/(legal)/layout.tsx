import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Logo href="/" sub={false} />
          <nav className="flex items-center gap-1 text-sm font-semibold">
            <Link href="/terms" className="rounded-lg px-3 py-2 text-muted hover:bg-canvas hover:text-ink">Terms</Link>
            <Link href="/privacy" className="rounded-lg px-3 py-2 text-muted hover:bg-canvas hover:text-ink">Privacy</Link>
            <Link href="/login" className="ml-1 hidden rounded-lg bg-brand-600 px-3.5 py-2 text-white hover:bg-brand-700 sm:inline-block">Sign in</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-muted sm:px-8">
          <p>© PayVerve. All rights reserved.</p>
          <p>
            Questions? <a href="mailto:help@payverve.com" className="font-medium text-brand-700 hover:underline">help@payverve.com</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
