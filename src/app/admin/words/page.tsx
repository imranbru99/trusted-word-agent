import Link from "next/link";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { requirePermission } from "@/server/session";
import { WordTable } from "@/components/word-table";

export const metadata = { title: "All words" };

export default async function AdminWordsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePermission("words.read.all");
  const query = one((await searchParams).q)?.trim().toLowerCase() || "";
  const rows = await prisma.wordDay.findMany({
    where: query ? { word: { contains: query } } : undefined,
    orderBy: { dayKey: "desc" },
    include: { card: { select: { id: true } }, user: { select: { email: true, name: true } } },
    take: 400,
  });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Words</p>
        <h1>Every word</h1>
      </header>
      <form className="actions" method="get">
        <label className="field">
          <span>Filter by word</span>
          <input name="q" defaultValue={query} />
        </label>
        <button className="btn btn-ghost" type="submit">Filter</button>
      </form>
      <Link className="btn btn-primary" href="/admin/words/new">Add a word</Link>
      <WordTable rows={rows} showAccount base="/admin/words" />
    </div>
  );
}
