import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = { title: "Closed", robots: { index: false, follow: false } };

export default function ForbiddenPage() {
  return (
    <div className="wrap page stack">
      <PageIntro kicker="Closed" title="This page is closed for your account." lede="Members stay in their own log. Staff cannot delete users or edit roles. An admin can open the tools that match the role." />
      <div className="actions">
        <Link className="btn btn-primary" href="/today">Go to today</Link>
        <Link className="btn btn-ghost" href="/">Home</Link>
      </div>
    </div>
  );
}
