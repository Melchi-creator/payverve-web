import type { Metadata } from "next";
import { Overview } from "./overview";

export const metadata: Metadata = { title: "Home" };

export default function DashboardHome() {
  return <Overview />;
}
