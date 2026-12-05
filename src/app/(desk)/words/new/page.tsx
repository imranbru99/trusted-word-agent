import { canWriteAll } from "@/lib/access";
import { dayKey } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { requireUser } from "@/server/session";
import { WordForm } from "@/components/word-form";
import { FieldError, PageIntro } from "@/components/ui";

export const metadata = { title: "New word" };

export default async function NewWordPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const query = await searchParams;
  const accounts = canWriteAll(user)
    ? await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } })
    : undefined;
  return (
    <div className="stack">
      <PageIntro kicker="New" title="Add a word." lede="One ordinary word for a day that does not have one yet." />
      <FieldError code={one(query.error)} />
      <WordForm returnTo="/words/new" day={dayKey()} accounts={accounts} ownerId={user.id} />
    </div>
  );
}
