import Link from "next/link";
import { notFound } from "next/navigation";
import { canViewWord } from "@/lib/access";
import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import { PrintButton } from "@/components/print-button";
import { CardFace } from "@/components/ui";

export const metadata = { title: "Card" };

export default async function CardPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const card = await prisma.wordCard.findUnique({ where: { id }, include: { wordDay: true } });
  if (!card || !canViewWord(user, card.wordDay.userId)) notFound();
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">{formatDay(card.wordDay.dayKey)}</p>
        <h1>Card</h1>
      </header>
      <CardFace line={card.line} />
      <div className="actions no-print">
        <PrintButton />
        <Link className="btn btn-ghost" href={`/words/${card.wordDayId}`}>Open the word</Link>
      </div>
    </div>
  );
}
