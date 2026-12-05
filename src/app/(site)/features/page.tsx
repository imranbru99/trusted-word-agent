import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Features",
  description: "One word a day, a filed card, a wordEnabled flag, roles, and a two-column CSV.",
  alternates: { canonical: "/features" },
};

const FEATURES = [
  ["One word a day", "A unique day on your account holds one mood word. The calendar shows the word in large type, and empty days stay empty."],
  ["TRUST_WORD", "The job files the word and the stored name on one card. Run it from the admin button or with npm run jobs."],
  ["wordEnabled", "The house flag allows or pauses card filing. Words can still be saved while the flag is off."],
  ["Optional sentence", "An ordinary sentence can stay with the day. A crisis sentence is not written."],
  ["CSV", "Download date and mood word only. The name and any sentence stay off the file."],
  ["Roles", "Admin, staff, and member. Staff cannot edit roles or delete users. The server actions enforce that."],
  ["Dark and light", "A soft green desk in both themes, with large type and wide margins."],
  ["In-app notices", "The desk can tell you that a card was filed. Nothing is emailed."],
];

export default function FeaturesPage() {
  return (
    <div className="wrap page stack-lg">
      <PageIntro
        kicker="Features"
        title="What the desk keeps."
        lede="The product is small on purpose. These are the pieces that make the private log work."
      />
      <div className="stack">
        {FEATURES.map(([title, body]) => (
          <article className="panel" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
