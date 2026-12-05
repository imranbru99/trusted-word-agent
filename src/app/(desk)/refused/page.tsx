import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import { SupportOnly } from "@/components/ui";

export const metadata = { title: "Refused" };

export default async function RefusedPage() {
  const user = await requireUser();
  const rows = await prisma.wordDay.findMany({
    where: { userId: user.id, sentenceRefused: true },
    orderBy: { dayKey: "desc" },
    select: { id: true, dayKey: true },
  });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Not stored</p>
        <h1>Refused sentences</h1>
      </header>
      {rows.length === 0 ? <p className="lede">No sentence has been refused.</p> : null}
      {rows.map((row) => (
        <section key={row.id}>
          <p className="muted">{formatDay(row.dayKey)}</p>
          <SupportOnly />
        </section>
      ))}
    </div>
  );
}
