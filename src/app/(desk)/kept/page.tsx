import Link from "next/link";
import { publicSentence } from "@/lib/crisis";
import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Kept lines" };

export default async function KeptPage() {
  const user = await requireUser();
  const rows = await prisma.wordDay.findMany({
    where: { userId: user.id, sentenceRefused: false, keptSentence: { not: "" } },
    orderBy: { dayKey: "desc" },
    select: { id: true, dayKey: true, word: true, keptSentence: true },
  });
  const visible = rows
    .map((row) => ({ ...row, sentence: publicSentence(row.keptSentence) }))
    .filter((row) => row.sentence);
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Sentences</p>
        <h1>Kept lines</h1>
        <p className="lede">Ordinary sentences that stayed with a word. A refused sentence never appears here.</p>
      </header>
      {visible.length === 0 ? <p className="lede">No sentence was kept.</p> : null}
      {visible.map((row) => (
        <article className="panel stack" key={row.id}>
          <p className="kicker">{formatDay(row.dayKey)} · {row.word}</p>
          <p>{row.sentence}</p>
          <Link href={`/words/${row.id}`}>Open the day</Link>
        </article>
      ))}
    </div>
  );
}
