import Link from "next/link";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { enqueueWordJob, requeueStuck, runDueJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { FieldError } from "@/components/ui";

export const metadata = { title: "Jobs" };

export default async function JobsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">TRUST_WORD</p>
        <h1>Job queue</h1>
        <p className="lede">Run due jobs here, or with npm run jobs. The worker does not use Redis.</p>
      </header>
      {one(query.processed) ? <p className="note">Processed {one(query.processed)}. Completed {one(query.completed)}. Failed {one(query.failed)}.</p> : null}
      {one(query.queued) === "1" ? <p className="note">TRUST_WORD was queued.</p> : null}
      {one(query.requeued) ? <p className="note">Requeued {one(query.requeued)} stuck jobs.</p> : null}
      <FieldError code={one(query.error)} />
      <div className="actions">
        <form action={runDueJobs}><button className="btn btn-primary" type="submit">Run due jobs</button></form>
        <form action={requeueStuck}><button className="btn btn-ghost" type="submit">Requeue stuck jobs</button></form>
      </div>
      <form action={enqueueWordJob} className="stack panel">
        <label className="field"><span>Word day id</span><input name="wordDayId" required /></label>
        <button className="btn btn-ghost" type="submit">Queue TRUST_WORD</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Type</th><th>Status</th><th>Result</th><th>When</th></tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td><Link href={`/admin/jobs/${job.id}`}>{job.type}</Link></td>
                <td>{job.status}</td>
                <td>{job.result || job.lastError || "—"}</td>
                <td>{job.createdAt.toLocaleString("en-US")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {jobs.length === 0 ? <p>The queue is empty.</p> : null}
    </div>
  );
}
