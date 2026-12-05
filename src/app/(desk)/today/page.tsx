import Link from "next/link";
import { canWriteAll } from "@/lib/access";
import { dayKey, formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { requireUser } from "@/server/session";
import { WordForm } from "@/components/word-form";
import { CardFace, FieldError, SupportOnly } from "@/components/ui";

export const metadata = { title: "Today" };

export default async function TodayPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const query = await searchParams;
  if (one(query.support) === "1") return <SupportOnly />;

  const today = dayKey();
  const row = await prisma.wordDay.findUnique({
    where: { userId_dayKey: { userId: user.id, dayKey: today } },
    include: { card: true },
  });
  const accounts = canWriteAll(user)
    ? await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } })
    : undefined;

  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">{formatDay(today)}</p>
        <h1>Today</h1>
        <p className="lede">One mood word. The card name on your profile is {user.cardName || "not stored yet"}.</p>
      </header>
      <FieldError code={one(query.error)} />
      {row ? (
        <section className="stack">
          <p className="word-hero">{row.word}</p>
          {row.card ? <CardFace line={row.card.line} /> : <p>This word is waiting for TRUST_WORD.</p>}
          <Link className="btn btn-ghost" href={`/words/${row.id}/edit`}>Edit today</Link>
        </section>
      ) : (
        <WordForm returnTo="/today" day={today} accounts={accounts} ownerId={user.id} />
      )}
    </div>
  );
}
