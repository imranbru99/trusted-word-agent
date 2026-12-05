import { FieldError, SavedNote } from "@/components/ui";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { deletePlan, savePlan } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Pricing admin" };

export default async function AdminPricingPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Pricing</p>
        <h1>Included plans</h1>
        <p className="lede">There is no checkout. These blocks explain what the install already contains.</p>
      </header>
      <SavedNote saved={one(query.saved)} />
      <FieldError code={one(query.error)} />
      <form action={savePlan} className="stack panel">
        <h2>New plan</h2>
        <label className="field"><span>Name</span><input name="name" required /></label>
        <label className="field"><span>Price label</span><input name="price" defaultValue="Included" required /></label>
        <label className="field"><span>Period</span><input name="period" defaultValue="on this install" /></label>
        <label className="field"><span>Description</span><textarea name="description" required /></label>
        <label className="field"><span>Features, one per line</span><textarea name="features" /></label>
        <label className="field"><span>Sort</span><input name="sortOrder" type="number" defaultValue={plans.length} /></label>
        <label className="check"><input type="checkbox" name="highlighted" value="true" /><span>Highlighted</span></label>
        <button className="btn btn-primary" type="submit">Save plan</button>
      </form>
      {plans.map((plan) => (
        <form action={savePlan} className="stack panel" key={plan.id}>
          <input type="hidden" name="id" value={plan.id} />
          <label className="field"><span>Name</span><input name="name" defaultValue={plan.name} required /></label>
          <label className="field"><span>Price label</span><input name="price" defaultValue={plan.price} required /></label>
          <label className="field"><span>Period</span><input name="period" defaultValue={plan.period} /></label>
          <label className="field"><span>Description</span><textarea name="description" defaultValue={plan.description} required /></label>
          <label className="field"><span>Features, one per line</span><textarea name="features" defaultValue={plan.features} /></label>
          <label className="field"><span>Sort</span><input name="sortOrder" type="number" defaultValue={plan.sortOrder} /></label>
          <label className="check"><input type="checkbox" name="highlighted" value="true" defaultChecked={plan.highlighted} /><span>Highlighted</span></label>
          <button className="btn btn-primary" type="submit">Update plan</button>
          <button className="btn btn-quiet" formAction={deletePlan} type="submit">Delete plan</button>
        </form>
      ))}
    </div>
  );
}
