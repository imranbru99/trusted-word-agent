import { FieldError, SavedNote } from "@/components/ui";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { deletePaper, savePaper } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Papers" };

export default async function PapersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const papers = await prisma.paper.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Papers</p>
        <h1>Card descriptions</h1>
        <p className="lede">Papers are words about the card. This desk does not upload files or photos.</p>
      </header>
      <SavedNote saved={one(query.saved)} />
      <FieldError code={one(query.error)} />
      <form action={savePaper} className="stack panel">
        <h2>New paper</h2>
        <label className="field"><span>Name</span><input name="name" required /></label>
        <label className="field"><span>Label</span><input name="label" required placeholder="paper:soft-green" /></label>
        <label className="field"><span>Note</span><textarea name="note" required /></label>
        <button className="btn btn-primary" type="submit">Save paper</button>
      </form>
      {papers.map((paper) => (
        <form action={savePaper} className="stack panel" key={paper.id}>
          <input type="hidden" name="id" value={paper.id} />
          <label className="field"><span>Name</span><input name="name" defaultValue={paper.name} required /></label>
          <label className="field"><span>Label</span><input name="label" defaultValue={paper.label} required /></label>
          <label className="field"><span>Note</span><textarea name="note" defaultValue={paper.note} required /></label>
          <button className="btn btn-primary" type="submit">Update paper</button>
          <button className="btn btn-quiet" formAction={deletePaper} type="submit">Delete paper</button>
        </form>
      ))}
    </div>
  );
}
