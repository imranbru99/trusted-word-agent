import Link from "next/link";
import { seesAllWords, wordWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import { WordTable } from "@/components/word-table";

export const metadata = { title: "Words" };

export default async function WordsPage() {
  const user = await requireUser();
  const rows = await prisma.wordDay.findMany({
    where: wordWhere(user),
    orderBy: { dayKey: "desc" },
    include: { card: { select: { id: true } }, user: { select: { email: true, name: true } } },
    take: 400,
  });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Log</p>
        <h1>Words</h1>
        <p className="lede">Each row is one day and one mood word.</p>
      </header>
      <Link className="btn btn-primary" href="/words/new">Add a word</Link>
      <WordTable rows={rows} showAccount={seesAllWords(user)} base="/words" />
    </div>
  );
}
