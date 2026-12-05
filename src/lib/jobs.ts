import { writeAudit } from "@/lib/audit";
import { isCrisisSentence } from "@/lib/crisis";
import { prisma } from "@/lib/db";
import { assertRefusedSentenceNotWritten } from "@/lib/guard";
import { wordEnabled } from "@/lib/settings";
import { filedLine, parseMoodWord } from "@/lib/words";

type TrustPayload = { wordDayId?: string };

export function parseTrustPayload(payload: string): TrustPayload {
  try {
    const parsed = JSON.parse(payload) as TrustPayload;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function enqueueTrustWord(wordDayId: string, createdById: string | null) {
  const pending = await prisma.job.findMany({
    where: { type: "TRUST_WORD", status: "pending" },
    select: { payload: true },
  });
  const duplicate = pending.some((job) => parseTrustPayload(job.payload).wordDayId === wordDayId);
  if (duplicate) return null;

  return prisma.job.create({
    data: {
      type: "TRUST_WORD",
      payload: JSON.stringify({ wordDayId }),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

export async function fileTrustWord(wordDayId: string, actorId: string | null) {
  await assertRefusedSentenceNotWritten(wordDayId);
  const enabled = await wordEnabled();
  const day = await prisma.wordDay.findUnique({
    where: { id: wordDayId },
    include: { user: { select: { id: true, cardName: true } } },
  });
  if (!day) throw new Error("That word day is not on this desk.");
  if (isCrisisSentence(day.keptSentence)) throw new Error("A refused sentence was written.");

  if (!enabled) {
    await writeAudit(actorId, "card.skipped", "WordDay", day.id, "wordEnabled is off. The card was not written.");
    return "wordEnabled is off. The card was not written.";
  }

  const name = day.user.cardName.trim();
  if (!name) throw new Error("A name is not stored on this account yet.");
  const word = parseMoodWord(day.word);
  if (!word) throw new Error("The mood word cannot be filed.");

  const line = filedLine(word, name);
  if (isCrisisSentence(line) || /[\r\n]/.test(line)) {
    throw new Error("The card line was refused.");
  }

  await prisma.wordCard.upsert({
    where: { wordDayId: day.id },
    create: { wordDayId: day.id, line },
    update: { line, filedAt: new Date() },
  });

  await prisma.notice.create({
    data: {
      userId: day.user.id,
      title: "Word filed",
      body: `Your word for ${day.dayKey} is on your card.`,
    },
  });
  await writeAudit(actorId, "card.file", "WordCard", day.id, line);
  return line;
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "TRUST_WORD") throw new Error(`No handler is registered for job type ${type}.`);
  const parsed = parseTrustPayload(payload);
  if (!parsed.wordDayId) throw new Error("TRUST_WORD needs a word day id.");
  return fileTrustWord(parsed.wordDayId, actorId);
}

export async function processDueJobs(now = new Date()) {
  await assertRefusedSentenceNotWritten();
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}

export async function requeueStuckJobs() {
  const result = await prisma.job.updateMany({
    where: { status: "processing" },
    data: { status: "pending", lastError: "" },
  });
  return result.count;
}
