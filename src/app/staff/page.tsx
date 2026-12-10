import type { Metadata } from "next";
import { CustomerSearch } from "./customer-search";

export const metadata: Metadata = { title: { absolute: "Customers · PayVerve Staff" } };

export default function StaffHome() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Find a customer</h1>
      <p className="mt-1.5 max-w-2xl text-sm text-muted">
        Correct a customer&apos;s identity details when they don&apos;t match their BVN record, check whether their
        account can receive money, and replace an account number BellBank has marked KYC-incomplete.
      </p>
      <CustomerSearch />
    </>
  );
}
