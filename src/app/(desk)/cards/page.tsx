import Link from "next/link";
import { wordWhere } from "@/lib/access";
import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Cards" };

export default async function CardsPage() {
  const user = await requireUser();
  const rows = await prisma.wordCard.findMany({
    where: { wordDay: wordWhere(user) },
    include: { wordDay: { select: { dayKey: true, word: true } } },
    orderBy: { filedAt: "desc" },
    take: 200,
  });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Filed</p>
        <h1>Cards</h1>
        <p className="lede">Each card is the TRUST_WORD line for one day.</p>
      </header>
      {rows.length === 0 ? <p className="lede">No card is filed yet.</p> : null}
      <div className="stack">
        {rows.map((card) => (
          <article className="panel stack" key={card.id}>
            <p className="kicker">{formatDay(card.wordDay.dayKey)}</p>
            <p className="lede">{card.line}</p>
            <Link href={`/cards/${card.id}`}>Open</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
