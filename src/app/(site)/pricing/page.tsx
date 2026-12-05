import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Trusted Word has no checkout. House, desk, and archive are included on this install.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap-wide page stack-lg">
      <PageIntro
        kicker="Pricing"
        title="No checkout on this desk."
        lede="The plans describe what is already included. There is no payment form, no card charge, and no subscription to cancel."
      />
      <div className="grid-3">
        {plans.map((plan) => (
          <article className="panel stack" key={plan.id}>
            <p className="kicker">{plan.highlighted ? "Start here" : "Included"}</p>
            <h2>{plan.name}</h2>
            <p className="stat"><b>{plan.price}</b></p>
            <p className="muted">{plan.period}</p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("\n").filter(Boolean).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p>
        <Link className="btn btn-primary" href="/register">Create an account</Link>
      </p>
    </div>
  );
}
