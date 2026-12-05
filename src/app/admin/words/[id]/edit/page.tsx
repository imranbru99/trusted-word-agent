import { notFound } from "next/navigation";
import { publicSentence } from "@/lib/crisis";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { requirePermission } from "@/server/session";
import { WordForm } from "@/components/word-form";
import { FieldError, PageIntro } from "@/components/ui";

export const metadata = { title: "Edit word" };

export default async function AdminEditWordPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("words.write.all");
  const { id } = await params;
  const query = await searchParams;
  const row = await prisma.wordDay.findUnique({ where: { id } });
  if (!row) notFound();
  const accounts = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
  return (
    <div className="stack">
      <PageIntro kicker="Edit" title="Edit this word." />
      <FieldError code={one(query.error)} />
      <WordForm
        returnTo={`/admin/words/${row.id}/edit`}
        day={row.dayKey}
        word={row.word}
        sentence={publicSentence(row.keptSentence)}
        id={row.id}
        accounts={accounts}
        ownerId={row.userId}
      />
    </div>
  );
}
