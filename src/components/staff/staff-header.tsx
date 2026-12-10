"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/client";

export function StaffHeader({ name }: { name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    try {
      await api("/api/staff/logout", { method: "POST" });
    } finally {
      router.replace("/staff/login");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Logo sub={false} href="/staff" />
          <span className="rounded-md bg-brand-950 px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white">
            Staff
          </span>
        </div>
        <div className="flex items-center gap-3">
          {name && <span className="hidden text-sm text-muted sm:inline">Signed in as {name}</span>}
          <Button variant="secondary" size="sm" onClick={signOut} loading={busy}>Sign out</Button>
        </div>
      </div>
    </header>
  );
}
