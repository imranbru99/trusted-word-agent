import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about the private word log, the card name, the CSV, and the wordEnabled flag.",
  alternates: { canonical: "/faq" },
};

const QUESTIONS = [
  ["Is the name on the card emailed?", "No. The name is stored as text and filed onto your card. Trusted Word does not email it and does not notify that person."],
  ["Can I store two words in one day?", "No. A day holds one mood word. Open that day and edit it if the word should change."],
  ["What is wordEnabled?", "It is a house flag. When it is on, TRUST_WORD writes the card. When it is off, the job records a skip and leaves the card unwritten. The word stays in the log either way."],
  ["What is in the CSV?", "Two columns: date and word. The stored name and any sentence are not in the file."],
  ["Does staff delete accounts?", "No. Server actions refuse account deletion and role edits unless the signed-in role is admin."],
  ["Is there a live model?", "No. Filing is a deterministic job. It copies the word and the stored name into one line."],
  ["Where do contact messages go?", "They are saved on this desk for an admin to read. The form does not send email."],
  ["What if a sentence needs emergency help?", "That sentence is not stored. The page shows three lines: You matter. Contact local emergency services. US 988."],
];

export default function FaqPage() {
  return (
    <div className="wrap page stack-lg">
      <PageIntro kicker="FAQ" title="Short answers." lede="The desk is small. These are the questions people ask before they trust it with a single word." />
      <div className="stack">
        {QUESTIONS.map(([question, answer]) => (
          <details className="panel" key={question}>
            <summary><h2>{question}</h2></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
