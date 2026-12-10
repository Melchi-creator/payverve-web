import type { Metadata } from "next";
import { SetupWizard } from "./wizard";

export const metadata: Metadata = { title: "Get started" };

export default function SetupPage() {
  return <SetupWizard />;
}
