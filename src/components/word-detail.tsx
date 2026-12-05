import Link from "next/link";
import { notFound } from "next/navigation";
import { canEditWord, canViewWord } from "@/lib/access";
import { publicSentence } from "@/lib/crisis";
import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { deleteWord } from "@/server/word-actions";
import { requireUser } from "@/server/session";
import { PrintButton } from "@/components/print-button";
import { CardFace, SupportOnly } from "@/components/ui";

export async function WordDetail({ id, surface }: { id: string; surface: "desk" | "admin" }) {
  const user = await requireUser();
  const row = await prisma.wordDay.findUnique({
    where: { id },
    include: { card: true, user: { select: { id: true, name: true, email: true } } },
  });
  if (!row || !canViewWord(user, row.userId)) notFound();
  const sentence = publicSentence(row.keptSentence);
  const editHref = surface === "admin" ? `/admin/words/${row.id}/edit` : `/words/${row.id}/edit`;
  const listHref = surface === "admin" ? "/admin/words" : "/words";

  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">{formatDay(row.dayKey)}</p>
        <p className="word-hero">{row.word}</p>
        {surface === "admin" ? <p className="muted">{row.user.name} · {row.user.email}</p> : null}
      </header>
      {row.card ? <CardFace line={row.card.line} /> : <p className="lede">TRUST_WORD has not filed this word yet.</p>}
      {row.sentenceRefused ? <SupportOnly /> : null}
      {sentence ? (
        <section className="panel">
          <p className="kicker">Kept sentence</p>
          <p className="lede">{sentence}</p>
        </section>
      ) : null}
      <div className="actions no-print">
        {canEditWord(user, row.userId) ? (
          <Link className="btn btn-primary" href={editHref}>
            Edit word
          </Link>
        ) : null}
        {row.card ? (
          <Link className="btn btn-ghost" href={surface === "admin" ? `/admin/cards/${row.card.id}` : `/cards/${row.card.id}`}>
            Open card
          </Link>
        ) : null}
        {row.card ? <PrintButton /> : null}
        <Link className="btn btn-ghost" href={listHref}>
          All words
        </Link>
        {canEditWord(user, row.userId) ? (
          <form action={deleteWord}>
            <input type="hidden" name="id" value={row.id} />
            <button className="btn btn-quiet" type="submit">
              Remove this day
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
