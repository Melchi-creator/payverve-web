import type { Metadata } from "next";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create a business account" };

export default function SignupPage() {
  return <SignupForm />;
}
