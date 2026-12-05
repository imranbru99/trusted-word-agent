import { notFound } from "next/navigation";
import { canEditWord, canViewWord, canWriteAll } from "@/lib/access";
import { publicSentence } from "@/lib/crisis";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { requireUser } from "@/server/session";
import { WordForm } from "@/components/word-form";
import { FieldError, PageIntro } from "@/components/ui";

export const metadata = { title: "Edit word" };

export default async function EditWordPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const row = await prisma.wordDay.findUnique({ where: { id } });
  if (!row || !canViewWord(user, row.userId)) notFound();
  if (!canEditWord(user, row.userId)) notFound();
  const accounts = canWriteAll(user)
    ? await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } })
    : undefined;
  return (
    <div className="stack">
      <PageIntro kicker="Edit" title="Change this day." lede="Saving replaces the word and queues TRUST_WORD again." />
      <FieldError code={one(query.error)} />
      <WordForm
        returnTo={`/words/${row.id}/edit`}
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
