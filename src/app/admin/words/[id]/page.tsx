import { WordDetail } from "@/components/word-detail";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Word" };

export default async function AdminWordPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("words.read.all");
  const { id } = await params;
  return <WordDetail id={id} surface="admin" />;
}
