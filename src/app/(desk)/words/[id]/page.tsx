import { WordDetail } from "@/components/word-detail";

export const metadata = { title: "Word" };

export default async function WordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <WordDetail id={id} surface="desk" />;
}
