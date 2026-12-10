import type { Metadata } from "next";
import { ApiSettings } from "./api-settings";

export const metadata: Metadata = { title: "API & Webhooks" };

export default function SettingsPage() {
  return <ApiSettings />;
}
