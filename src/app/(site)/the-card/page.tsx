import type { Metadata } from "next";
import { CardFace, PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "The card",
  description: "TRUST_WORD files one mood word and the stored name on the same card.",
  alternates: { canonical: "/the-card" },
};

export default function TheCardPage() {
  return (
    <div className="wrap page stack-lg">
      <PageIntro
        kicker="The card"
        title="Word and name, same card."
        lede="The filed line is plain text. It names the word and the name you stored. It does not include an optional sentence."
      />
      <CardFace line="Word: quiet. Name on the card: a name you type." />
      <section className="prose">
        <p>
          TRUST_WORD is the only job on this desk. It reads the mood word and the name stored on the account, then writes one line. A notice on your own desk says the word was filed. That notice does not repeat the stored name and it is not sent to anyone else.
        </p>
        <p>
          When the wordEnabled flag is off, the job records a skip and does not write the card. The word remains in the log. An admin turns the flag back on from settings and runs the queue again.
        </p>
        <p>
          A CSV export never includes the card line. The file has two columns: date and word.
        </p>
      </section>
    </div>
  );
}
