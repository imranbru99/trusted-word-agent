import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "About",
  description: "Trusted Word is a private desk for one mood word a day and a name stored as text on the same card.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="wrap page stack-lg">
      <PageIntro
        kicker="About"
        title="A desk for one word."
        lede="Trusted Word was made for people who want a record of the day without a feed, a thread, or a score."
      />
      <section className="prose">
        <p>
          The log is private. You sign in, choose one mood word, and leave the rest of the day outside the box. A trusted adult name can sit on the same card as text you typed. The desk does not email that person, does not notify them, and does not keep a directory of other people.
        </p>
        <p>
          There is no chat, no photo album, no map, and no direct message. A contact form saves a note for the house admin. It does not send mail. Background work is a row in the job table, not a live model and not a queue in Redis.
        </p>
        <p>
          Staff can help run the desk. They cannot delete accounts and they cannot change role permissions. Those two actions stay with an admin, and the server actions refuse them for anyone else.
        </p>
        <h2>What a day holds</h2>
        <p>
          A day holds a date and a word. An optional sentence can stay when it is ordinary. A sentence that needs emergency help is not written. The page then shows three lines: you matter, contact local emergency services, and US 988. The product does not describe methods.
        </p>
      </section>
    </div>
  );
}
