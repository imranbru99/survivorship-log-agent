import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deletePlan, savePlan } from "@/server/content-actions";

export const metadata: Metadata = { title: "Pricing" };

export default async function AdminPricing({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHead kicker="Pricing" title="Describe a plan. Do not take payment." lede="There is no checkout. Saving a plan only changes the public pricing page." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {plans.map((plan) => (
        <form className="card stack" key={plan.id} action={savePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <label>Name<input name="name" required defaultValue={plan.name} /></label>
          <label>Slug<input name="slug" defaultValue={plan.slug} /></label>
          <label>Description<textarea name="description" required minLength={8} defaultValue={plan.description} /></label>
          <label>Features, one per line<textarea name="features" defaultValue={plan.features} /></label>
          <label>Price in cents<input name="priceCents" type="number" min={0} defaultValue={plan.priceCents} /></label>
          <label>Interval
            <select name="interval" defaultValue={plan.interval}>
              <option value="month">month</option>
              <option value="year">year</option>
            </select>
          </label>
          <label>Sort<input name="sortOrder" type="number" defaultValue={plan.sortOrder} /></label>
          <label className="check"><input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} /> Highlighted</label>
          <label className="check"><input type="checkbox" name="active" defaultChecked={plan.active} /> Active</label>
          <button className="btn" type="submit">Save plan</button>
        </form>
      ))}
      {plans.map((plan) => (
        <form key={`del-${plan.id}`} action={deletePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <button className="btn btn-ghost" type="submit">Remove {plan.name}</button>
        </form>
      ))}
    </>
  );
}
