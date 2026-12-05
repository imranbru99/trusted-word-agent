import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Large type, wide space, a skip link, labels, and a dark and light theme on Trusted Word.",
  alternates: { canonical: "/accessibility" },
};

export default function AccessibilityPage() {
  return (
    <div className="wrap page stack-lg">
      <PageIntro kicker="Accessibility" title="Large type and room to read." lede="The desk is built with wide margins, a skip link, labeled fields, and a theme you can switch." />
      <section className="prose">
        <p>Headings use a display face at a large size. Body text sits near 1.2 rem with open line height. Buttons and fields have visible focus. The theme control switches between light and dark and keeps the choice in this browser.</p>
        <p>Forms use labels, not color alone. Errors are text. The card line is real text, so a screen reader can read the word and the stored name. There are no photos of people and no uploaded images.</p>
        <p>If a page is hard to use, write through the contact form or to me@imrandev.bd. The message stays on the desk unless you use email yourself.</p>
      </section>
    </div>
  );
}
