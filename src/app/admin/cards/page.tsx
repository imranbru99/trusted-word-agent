import Link from "next/link";
import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { enqueueWordJob } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All cards" };

export default async function AdminCardsPage() {
  await requirePermission("words.read.all");
  const [cards, waiting] = await Promise.all([
    prisma.wordCard.findMany({
      include: { wordDay: { select: { dayKey: true, word: true, user: { select: { email: true } } } } },
      orderBy: { filedAt: "desc" },
      take: 200,
    }),
    prisma.wordDay.findMany({ where: { card: null }, orderBy: { dayKey: "desc" }, take: 50, include: { user: { select: { email: true } } } }),
  ]);
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Cards</p>
        <h1>Filed lines</h1>
      </header>
      {waiting.length ? (
        <section className="stack">
          <h2>Waiting</h2>
          {waiting.map((row) => (
            <form action={enqueueWordJob} key={row.id} className="actions">
              <input type="hidden" name="wordDayId" value={row.id} />
              <input type="hidden" name="returnTo" value="/admin/cards" />
              <span>{row.dayKey} · {row.word} · {row.user.email}</span>
              <button className="btn btn-ghost" type="submit">Queue TRUST_WORD</button>
            </form>
          ))}
        </section>
      ) : null}
      {cards.map((card) => (
        <article className="panel" key={card.id}>
          <p className="kicker">{formatDay(card.wordDay.dayKey)} · {card.wordDay.user.email}</p>
          <p className="lede">{card.line}</p>
          <Link href={`/admin/cards/${card.id}`}>Open</Link>
        </article>
      ))}
      {cards.length === 0 ? <p>No card is filed yet.</p> : null}
    </div>
  );
}
