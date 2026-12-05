import type { Metadata } from "next";
import { FieldError, PageIntro, SavedNote } from "@/components/ui";
import { one } from "@/lib/paths";
import { sendContact } from "@/server/contact-actions";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to Trusted Word. The form saves a message on this desk and does not send email.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  return (
    <div className="wrap page stack-lg">
      <PageIntro
        kicker="Contact"
        title="Write to the desk."
        lede="The form saves a message here. It does not send email, and it does not contact the name stored on a card."
      />
      <SavedNote saved={one(query.sent)} />
      <FieldError code={one(query.error)} />
      <form action={sendContact} className="stack panel">
        <label className="sr-only" htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" className="sr-only" />
        <label className="field">
          <span>Name</span>
          <input name="name" required autoComplete="name" />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label className="field">
          <span>Subject</span>
          <input name="subject" required />
        </label>
        <label className="field">
          <span>Message</span>
          <textarea name="message" required />
        </label>
        <button className="btn btn-primary" type="submit">Save message</button>
      </form>
      <section className="prose">
        <h2>Publisher</h2>
        <p>Imran Ahmed</p>
        <p>Email: me@imrandev.bd</p>
        <p>GitHub: https://github.com/imranbru99</p>
      </section>
    </div>
  );
}
