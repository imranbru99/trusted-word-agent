"use server";

import { redirect } from "next/navigation";
import { canEditWord, canWriteWords, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { isCrisisSentence } from "@/lib/crisis";
import { dayKey, parseDayKey } from "@/lib/dates";
import { prisma, refusalCaught } from "@/lib/db";
import { assertRefusedSentenceNotWritten } from "@/lib/guard";
import { enqueueTrustWord } from "@/lib/jobs";
import { safeNext } from "@/lib/paths";
import { parseMoodWord } from "@/lib/words";
import { requireUser } from "@/server/session";

function back(formData: FormData, code: string): never {
  const path = safeNext(String(formData.get("returnTo") || "/words/new"), "/words/new");
  redirect(`${path}?error=${code}`);
}

export async function saveWord(formData: FormData) {
  const actor = await requireUser();
  if (!canWriteWords(actor)) redirect("/forbidden");

  const rawWord = String(formData.get("word") || "");
  const rawSentence = String(formData.get("sentence") || "");
  const requestedDay = parseDayKey(String(formData.get("dayKey") || ""));
  const day = requestedDay ?? dayKey();
  const existingId = String(formData.get("id") || "");

  if (isCrisisSentence(rawWord)) redirect("/today?support=1");
  if (!requestedDay && String(formData.get("dayKey") || "").trim()) back(formData, "word");
  if (day > dayKey()) back(formData, "future");

  const word = parseMoodWord(rawWord);
  if (!word) back(formData, "word");

  const refused = isCrisisSentence(rawSentence);
  const keptSentence = refused ? "" : rawSentence.trim();
  if (!refused && keptSentence.length > 400) back(formData, "long");

  let ownerId = actor.id;
  if (!existingId) {
    const resolved = await resolveOwnerId(actor, String(formData.get("userId") || ""));
    if (!resolved) back(formData, "owner");
    ownerId = resolved;
  }

  try {
    if (existingId) {
      const existing = await prisma.wordDay.findUnique({ where: { id: existingId } });
      if (!existing || !canEditWord(actor, existing.userId)) redirect("/forbidden");
      await prisma.wordDay.update({
        where: { id: existing.id },
        data: { word, dayKey: day, keptSentence, sentenceRefused: refused },
      });
      await assertRefusedSentenceNotWritten(existing.id);
      await writeAudit(
        actor.id,
        refused ? "word.sentence_refused" : "word.update",
        "WordDay",
        existing.id,
        refused ? "Optional sentence was not stored." : `Stored the word ${word} for ${day}.`,
      );
      await enqueueTrustWord(existing.id, actor.id);
      redirect(refused ? "/today?support=1" : `/words/${existing.id}`);
    }

    const created = await prisma.wordDay.create({
      data: { userId: ownerId, dayKey: day, word, keptSentence, sentenceRefused: refused },
    });
    await assertRefusedSentenceNotWritten(created.id);
    await writeAudit(
      actor.id,
      refused ? "word.sentence_refused" : "word.create",
      "WordDay",
      created.id,
      refused ? "Optional sentence was not stored." : `Stored the word ${word} for ${day}.`,
    );
    await enqueueTrustWord(created.id, actor.id);
    redirect(refused ? "/today?support=1" : `/words/${created.id}`);
  } catch (error) {
    if (isRedirect(error)) throw error;
    if (isUnique(error)) back(formData, "day");
    if (refusalCaught(error)) redirect("/today?support=1");
    throw error;
  }
}

function isRedirect(error: unknown) {
  return typeof error === "object" && error !== null && "digest" in error && String((error as { digest?: unknown }).digest).includes("NEXT_REDIRECT");
}

function isUnique(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === "P2002";
}

export async function deleteWord(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const row = await prisma.wordDay.findUnique({ where: { id } });
  if (!row || !canEditWord(actor, row.userId)) redirect("/forbidden");
  await prisma.wordDay.delete({ where: { id } });
  await writeAudit(actor.id, "word.delete", "WordDay", id, `Removed the word for ${row.dayKey}.`);
  redirect("/words");
}
