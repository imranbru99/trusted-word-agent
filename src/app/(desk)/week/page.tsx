import Link from "next/link";
import { formatDay, recentDays } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Week" };

export default async function WeekPage() {
  const user = await requireUser();
  const days = recentDays(7);
  const rows = await prisma.wordDay.findMany({
    where: { userId: user.id, dayKey: { in: days } },
    select: { id: true, dayKey: true, word: true },
  });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Seven days</p>
        <h1>This week</h1>
        <p className="lede">Your own words for the last seven days, including today. Empty days stay empty.</p>
      </header>
      <div className="stack">
        {days.map((day) => {
          const row = rows.find((item) => item.dayKey === day);
          return (
            <article className="panel" key={day}>
              <p className="muted">{formatDay(day)}</p>
              {row ? (
                <p><Link className="word-hero" href={`/words/${row.id}`}>{row.word}</Link></p>
              ) : (
                <p className="lede">No word</p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
