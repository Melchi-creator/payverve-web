import { redirect } from "next/navigation";

// The marketing site lives elsewhere; this app is the business dashboard.
export default function Home() {
  redirect("/login");
}
