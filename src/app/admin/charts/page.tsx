import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Charts" };

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function ChartsPage() {
  await requireDesk();
  const words = await prisma.wordDay.findMany({
    select: { word: true, dayKey: true, sentenceRefused: true, card: { select: { id: true } } },
  });
  const filed = words.filter((word) => word.card).length;
  const waiting = words.length - filed;
  const refused = words.filter((word) => word.sentenceRefused).length;
  const byLength = new Map<number, number>();
  const byWeekday = new Map<string, number>();
  for (const word of words) {
    byLength.set(word.word.length, (byLength.get(word.word.length) || 0) + 1);
    const date = new Date(Number(word.dayKey.slice(0, 4)), Number(word.dayKey.slice(5, 7)) - 1, Number(word.dayKey.slice(8, 10)));
    const label = WEEKDAYS[date.getDay()] || "Day";
    byWeekday.set(label, (byWeekday.get(label) || 0) + 1);
  }
  const lengthRows = [...byLength.entries()].sort((a, b) => a[0] - b[0]);
  const maxLength = Math.max(1, ...lengthRows.map((row) => row[1]));
  const weekdayRows = WEEKDAYS.map((day) => [day, byWeekday.get(day) || 0] as const);
  const maxWeek = Math.max(1, ...weekdayRows.map((row) => row[1]));

  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Charts</p>
        <h1>The shape of the log</h1>
        <p className="lede">{words.length} words. {filed} filed. {waiting} waiting. {refused} days kept the sentence off the record.</p>
      </header>
      <section className="panel stack">
        <h2>Filed and waiting</h2>
        <Bar label="Filed" count={filed} max={Math.max(1, words.length)} />
        <Bar label="Waiting" count={waiting} max={Math.max(1, words.length)} />
      </section>
      <section className="panel stack">
        <h2>Word length</h2>
        {lengthRows.length === 0 ? <p>No words yet.</p> : null}
        {lengthRows.map(([length, count]) => (
          <Bar key={length} label={`${length} letters`} count={count} max={maxLength} />
        ))}
      </section>
      <section className="panel stack">
        <h2>Weekday</h2>
        {weekdayRows.map(([label, count]) => (
          <Bar key={label} label={label} count={count} max={maxWeek} />
        ))}
      </section>
    </div>
  );
}

function Bar({ label, count, max }: { label: string; count: number; max: number }) {
  const width = count === 0 ? 0 : Math.max(8, Math.round((count / max) * 100));
  return (
    <div className="bar-row">
      <span>{label}</span>
      <span className="bar-track"><span className="bar" style={{ width: `${width}%` }} /></span>
      <span>{count}</span>
    </div>
  );
}
