import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "How it works",
  description: "Choose one mood word, store a name as text, and let TRUST_WORD file both on the same card.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  return (
    <div className="wrap page stack-lg">
      <PageIntro
        kicker="How it works"
        title="Four quiet steps."
        lede="The desk does one thing well: it files a word and a stored name on the same card."
      />
      <ol className="stack-lg prose">
        <li>
          <h2>Open a private log</h2>
          <p>Create an account. You start as a member. An admin can later open a staff desk. Members see only their own words.</p>
        </li>
        <li>
          <h2>Type one word</h2>
          <p>Each day accepts a single mood word, such as quiet. Letters only. If that day already has a word, edit it instead of adding a second line.</p>
        </li>
        <li>
          <h2>Store a name as text</h2>
          <p>On your profile, type the name that should appear on the card. It is stored as text. Trusted Word has no mailer and does not notify that person.</p>
        </li>
        <li>
          <h2>File the card</h2>
          <p>
            Saving a word queues TRUST_WORD. An admin runs the queue from the jobs page, or from <code>npm run jobs</code>. When wordEnabled is on, the card reads in this shape: Word: quiet. Name on the card: the name you stored.
          </p>
        </li>
      </ol>
      <p>
        <Link href="/the-card">Read the card page</Link>
      </p>
    </div>
  );
}
