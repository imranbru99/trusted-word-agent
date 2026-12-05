import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = { title: "Server error", robots: { index: false, follow: false } };

export default function ServerErrorPage() {
  return (
    <div className="wrap page stack">
      <PageIntro kicker="Server" title="The desk could not finish that request." lede="This page is the public server-error view. Your word was not changed by opening it." />
      <Link className="btn btn-primary" href="/">Return home</Link>
    </div>
  );
}
