import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { StaffHeader } from "@/components/staff/staff-header";
import { STAFF_COOKIE } from "@/lib/server/staff";

export const metadata: Metadata = {
  title: { default: "Staff", template: "%s · PayVerve Staff" },
  robots: { index: false, follow: false },
};

async function Header() {
  const jar = await cookies();
  if (!jar.get(STAFF_COOKIE.access)?.value) return null;
  return <StaffHeader name={jar.get(STAFF_COOKIE.name)?.value ?? ""} />;
}

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-canvas">
      <Suspense>
        <Header />
      </Suspense>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
