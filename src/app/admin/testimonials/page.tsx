import { FieldError, SavedNote } from "@/components/ui";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { deleteQuote, saveQuote } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Quotes</p>
        <h1>Notes from readers</h1>
      </header>
      <SavedNote saved={one(query.saved)} />
      <FieldError code={one(query.error)} />
      <form action={saveQuote} className="stack panel">
        <h2>New quote</h2>
        <label className="field"><span>Name</span><input name="name" required /></label>
        <label className="field"><span>Role</span><input name="role" /></label>
        <label className="field"><span>Quote</span><textarea name="quote" required /></label>
        <label className="field"><span>Sort</span><input name="sortOrder" type="number" defaultValue={quotes.length} /></label>
        <label className="check"><input type="checkbox" name="published" value="true" defaultChecked /><span>Published</span></label>
        <button className="btn btn-primary" type="submit">Save quote</button>
      </form>
      {quotes.map((quote) => (
        <form action={saveQuote} className="stack panel" key={quote.id}>
          <input type="hidden" name="id" value={quote.id} />
          <label className="field"><span>Name</span><input name="name" defaultValue={quote.name} required /></label>
          <label className="field"><span>Role</span><input name="role" defaultValue={quote.role} /></label>
          <label className="field"><span>Quote</span><textarea name="quote" defaultValue={quote.quote} required /></label>
          <label className="field"><span>Sort</span><input name="sortOrder" type="number" defaultValue={quote.sortOrder} /></label>
          <label className="check"><input type="checkbox" name="published" value="true" defaultChecked={quote.published} /><span>Published</span></label>
          <button className="btn btn-primary" type="submit">Update quote</button>
          <button className="btn btn-quiet" formAction={deleteQuote} type="submit">Delete quote</button>
        </form>
      ))}
    </div>
  );
}
