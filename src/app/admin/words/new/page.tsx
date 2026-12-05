import { dayKey } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { requirePermission } from "@/server/session";
import { WordForm } from "@/components/word-form";
import { FieldError, PageIntro } from "@/components/ui";

export const metadata = { title: "New word" };

export default async function AdminNewWordPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const actor = await requirePermission("words.write.all");
  const query = await searchParams;
  const accounts = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
  return (
    <div className="stack">
      <PageIntro kicker="New" title="Add a word for an account." />
      <FieldError code={one(query.error)} />
      <WordForm returnTo="/admin/words/new" day={dayKey()} accounts={accounts} ownerId={actor.id} />
    </div>
  );
}
