import type { Metadata } from "next";
import Link from "next/link";
import { Disclaimer, PageHead } from "@/components/ui";
import { lines, priceLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  return (
    <article className="wrap section">
      <PageHead
        kicker="Pricing"
        title="Plans describe the book. They do not check out."
        lede="After Clinic lists what each desk includes. There is no cart, no card form, and no payment provider on this site. Ask the office if you want a walkthrough."
      />
      <div className="grid-3">
        {plans.map((plan) => (
          <article className="card" key={plan.id}>
            <p className="kicker">{plan.highlighted ? "Usual desk" : "Plan"}</p>
            <h2>{plan.name}</h2>
            <p className="lede">{priceLabel(plan.priceCents, plan.interval)}</p>
            <p>{plan.description}</p>
            <ul>
              {lines(plan.features).map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
          </article>
        ))}
      </div>
      <p><Link className="btn btn-primary" href="/contact">Ask about a plan</Link></p>
      <Disclaimer />
    </article>
  );
}
