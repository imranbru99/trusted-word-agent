import { isCrisisSentence } from "@/lib/crisis";
import { prisma } from "@/lib/db";

export async function assertRefusedSentenceNotWritten(wordDayId?: string) {
  const rows = await prisma.wordDay.findMany({
    where: wordDayId ? { id: wordDayId } : undefined,
    select: { id: true, keptSentence: true },
  });

  let found = false;
  for (const row of rows) {
    if (!isCrisisSentence(row.keptSentence)) continue;
    found = true;
    await prisma.wordDay.update({
      where: { id: row.id },
      data: { keptSentence: "", sentenceRefused: true },
    });
    const again = await prisma.wordDay.findUnique({
      where: { id: row.id },
      select: { keptSentence: true },
    });
    if (again && isCrisisSentence(again.keptSentence)) {
      throw new Error("A refused sentence was written.");
    }
  }

  if (found) throw new Error("A refused sentence was written.");
}
