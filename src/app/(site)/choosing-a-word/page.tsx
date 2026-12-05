import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Choosing a word",
  description: "How to choose one ordinary mood word for a private daily log.",
  alternates: { canonical: "/choosing-a-word" },
};

export default function ChoosingPage() {
  return (
    <div className="wrap page stack-lg">
      <PageIntro
        kicker="Practice"
        title="Choose one ordinary word."
        lede="The word is a label for the day, not a grade and not a story you owe anyone."
      />
      <section className="prose">
        <p>
          Use a single word of letters. quiet, bright, heavy, slow, and kind are all complete entries. The desk stores the word in lower case. A second word on the same day replaces the first.
        </p>
        <p>
          You do not have to explain the word. An optional sentence can sit beside it when the sentence is ordinary. If you skip the sentence, the day is still finished.
        </p>
        <h2>What not to force</h2>
        <p>
          Do not turn the month into a score. Repeated words are allowed. Missing days stay blank. The calendar does not scold you for a gap.
        </p>
        <ul>
          <li>One word, not a sentence in the word field.</li>
          <li>A name on the card is text you type, not a contact action.</li>
          <li>The export keeps the date and the word, and leaves the name out.</li>
        </ul>
      </section>
    </div>
  );
}
