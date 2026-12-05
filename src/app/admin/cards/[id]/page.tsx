import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { CardFace } from "@/components/ui";

export const metadata = { title: "Card" };

export default async function AdminCardPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("words.read.all");
  const { id } = await params;
  const card = await prisma.wordCard.findUnique({
    where: { id },
    include: { wordDay: { include: { user: { select: { email: true } } } } },
  });
  if (!card) notFound();
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">{formatDay(card.wordDay.dayKey)} · {card.wordDay.user.email}</p>
        <h1>Card</h1>
      </header>
      <CardFace line={card.line} />
      <Link href={`/admin/words/${card.wordDayId}`}>Open the word</Link>
    </div>
  );
}
