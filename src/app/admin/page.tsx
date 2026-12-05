import Link from "next/link";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { wordEnabled } from "@/lib/settings";
import { runDueJobs } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Admin" };

export default async function AdminHome({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireDesk();
  const query = await searchParams;
  const [words, cards, accounts, pending, latest, enabled] = await Promise.all([
    prisma.wordDay.count(),
    prisma.wordCard.count(),
    prisma.user.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.wordCard.findFirst({ orderBy: { filedAt: "desc" } }),
    wordEnabled(),
  ]);
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Admin</p>
        <h1>House desk</h1>
        <p className="lede">wordEnabled is {enabled ? "true" : "false"}. Pending TRUST_WORD jobs: {pending}.</p>
      </header>
      {one(query.processed) ? (
        <p className="note">Processed {one(query.processed)}. Completed {one(query.completed)}. Failed {one(query.failed)}.</p>
      ) : null}
      <div className="grid-3">
        <div className="panel stat"><b>{words}</b><span>Words</span></div>
        <div className="panel stat"><b>{cards}</b><span>Cards</span></div>
        <div className="panel stat"><b>{accounts}</b><span>Accounts</span></div>
      </div>
      {latest ? (
        <article className="card-face">
          <p className="kicker">Latest card</p>
          <p>{latest.line}</p>
        </article>
      ) : (
        <p>No card is filed yet.</p>
      )}
      <div className="actions">
        <form action={runDueJobs}>
          <button className="btn btn-primary" type="submit">Run due jobs</button>
        </form>
        <Link className="btn btn-ghost" href="/admin/jobs">Open the queue</Link>
      </div>
    </div>
  );
}
