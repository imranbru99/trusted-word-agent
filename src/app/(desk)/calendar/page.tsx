import Link from "next/link";
import { currentMonth, formatDay, monthKey, monthLabel, monthMatrix, parseMonth, shiftMonth, WEEKDAYS } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { requireUser } from "@/server/session";

export const metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const query = await searchParams;
  const cursor = parseMonth(one(query.m)) ?? currentMonth();
  const today = currentMonth();
  const future = cursor.year > today.year || (cursor.year === today.year && cursor.month > today.month);
  const active = future ? today : cursor;
  const cells = monthMatrix(active);
  const rows = await prisma.wordDay.findMany({
    where: { userId: user.id, dayKey: { startsWith: monthKey(active) } },
    select: { id: true, dayKey: true, word: true },
  });
  const byDay = new Map(rows.map((row) => [row.dayKey, row]));
  const prev = shiftMonth(active, -1);
  const next = shiftMonth(active, 1);
  const nextAllowed = next.year < today.year || (next.year === today.year && next.month <= today.month);

  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Month</p>
        <h1>{monthLabel(active)}</h1>
        <div className="actions">
          <Link className="btn btn-ghost" href={`/calendar?m=${monthKey(prev)}`}>Previous</Link>
          {nextAllowed ? <Link className="btn btn-ghost" href={`/calendar?m=${monthKey(next)}`}>Next</Link> : null}
        </div>
      </header>
      <div className="month">
        {WEEKDAYS.map((day) => (
          <div className="weekday" key={day}>{day}</div>
        ))}
        {cells.map((day, index) => {
          const row = day ? byDay.get(day) : undefined;
          return (
            <div className="day-cell" key={day ?? `empty-${index}`}>
              {day ? <span className="muted">{Number(day.slice(8))}</span> : null}
              {row ? <strong><Link href={`/words/${row.id}`}>{row.word}</Link></strong> : null}
              {day && !row ? <span className="sr-only">{formatDay(day)} has no word</span> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
