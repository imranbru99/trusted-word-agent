import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Trusted Word stores a mood word and a name as text, without email or a people directory.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="wrap page stack-lg">
      <PageIntro kicker="Privacy" title="The log stays on this install." lede="Trusted Word keeps your word and your stored name in the SQLite file for this desk." />
      <section className="prose">
        <p>An account holds a name, an email, an optional phone, a password hash, and the text name that appears on your card. There is no address field and no location.</p>
        <p>Mood words are tied to your account and a date. An ordinary optional sentence can be stored with the day. A crisis sentence is not written. The CSV you download contains the date and the mood word only.</p>
        <p>The stored name is copied onto your card by the TRUST_WORD job. It is not emailed. In-app notices about a filed word do not include that name and are not delivered to that person.</p>
        <p>Members do not see other people. Staff and admin accounts exist so the install can be run. That account list is not a social directory and it is not public.</p>
        <p>Contact messages are saved for the desk to read. The form does not send them onward by email. You may also write to me@imrandev.bd outside this app.</p>
        <p>Session cookies are httpOnly, signed with HS256, and last seven days. Signing out clears the cookie.</p>
      </section>
    </div>
  );
}
