import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Job" };

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: { select: { email: true } } } });
  if (!job) notFound();
  return (
    <div className="stack">
      <p className="kicker">{job.type}</p>
      <h1>{job.status}</h1>
      <dl className="panel stack">
        <div><dt>Payload</dt><dd>{job.payload}</dd></div>
        <div><dt>Result</dt><dd>{job.result || "None yet"}</dd></div>
        <div><dt>Last error</dt><dd>{job.lastError || "None"}</dd></div>
        <div><dt>Attempts</dt><dd>{job.attempts}</dd></div>
        <div><dt>Queued by</dt><dd>{job.createdBy?.email || "System"}</dd></div>
      </dl>
    </div>
  );
}
