import Link from "next/link";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Export" };

export default async function ExportPage() {
  const user = await requireUser();
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">CSV</p>
        <h1>Date and word.</h1>
        <p className="lede">The file has two columns: date and word. The stored name and any sentence are left out.</p>
      </header>
      <pre className="panel">date,word{"\n"}2026-12-05,quiet</pre>
      <div className="actions">
        <Link className="btn btn-primary" href="/api/words/export">Download my words</Link>
        {can(user, "export.words") ? <Link className="btn btn-ghost" href="/api/words/export?scope=all">Download every word</Link> : null}
      </div>
      <p className="muted">The house file still uses only those two columns. It does not add an account column.</p>
    </div>
  );
}
