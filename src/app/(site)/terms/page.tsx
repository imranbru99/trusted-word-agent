import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Trusted Word private log on this install.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="wrap page stack-lg">
      <PageIntro kicker="Terms" title="Use the desk as a private log." lede="These terms cover a household install of Trusted Word. They are not a service contract with a hospital or a clinic." />
      <section className="prose">
        <p>You keep one mood word for each day on your account. You are responsible for the word you type and for the name you store as text. Do not store a name you are not willing to see on your own card.</p>
        <p>Staff may edit words and run the job queue. Staff may not delete users and may not edit roles. Those limits are enforced in server actions, not only in the screen.</p>
        <p>There is no checkout. Pricing pages describe what is included. Do not send payment details to this desk.</p>
        <p>The journal is general writing about a private word log. It is not personal advice. The disclaimer explains the limit of the product.</p>
        <p>You may close your use by asking an admin to pause or remove the account. An admin cannot remove the last admin account.</p>
      </section>
    </div>
  );
}
