import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerRepair } from "./customer-repair";

export const metadata: Metadata = { title: "Customer" };

export default function CustomerPage() {
  return (
    <Suspense>
      <CustomerRepair />
    </Suspense>
  );
}
