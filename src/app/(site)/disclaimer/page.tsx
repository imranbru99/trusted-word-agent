import type { Metadata } from "next";
import { PageIntro, SupportOnly } from "@/components/ui";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Trusted Word is a private log. It is not medical care, therapy, or a crisis service.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <div className="wrap page stack-lg">
      <PageIntro
        kicker="Disclaimer"
        title="A log, not care."
        lede="Trusted Word is not medical care, therapy, or a crisis service. It does not diagnose, treat, or tell you what to do."
      />
      <section className="prose">
        <p>The mood word is a label you chose. The card is text. Neither one is a clinical record unless you decide, outside this product, to treat your own export that way.</p>
        <p>If a sentence needs emergency help, the desk does not store that sentence and does not describe methods. It shows only these lines:</p>
      </section>
      <SupportOnly />
    </div>
  );
}
