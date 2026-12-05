import { wordEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";
import { SupportOnly } from "@/components/ui";

export const metadata = { title: "Guide" };

export default async function GuidePage() {
  const user = await requireUser();
  const enabled = await wordEnabled();
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Guide</p>
        <h1>How this desk works.</h1>
      </header>
      <section className="prose">
        <p>Save one mood word for a day. Put the card name on your profile. TRUST_WORD files both when an admin runs the queue.</p>
        <p>wordEnabled is {enabled ? "on" : "off"}. When it is off, the job does not write a card.</p>
        <p>Your stored name is {user.cardName || "not set"}. It is text on the card. It is not emailed and the person is not notified.</p>
        <p>If an optional sentence needs emergency help, it is not stored. The page shows only these lines:</p>
      </section>
      <SupportOnly />
    </div>
  );
}
