import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";

export function seesAllWords(user: SessionUser) {
  return can(user, "words.read.all");
}

export function canWriteAll(user: SessionUser) {
  return can(user, "words.write.all");
}

export function canWriteWords(user: SessionUser) {
  return can(user, "words.write.own") || can(user, "words.write.all");
}

export function canReadWords(user: SessionUser) {
  return can(user, "words.read.own") || can(user, "words.read.all");
}

export function wordWhere(user: SessionUser): Prisma.WordDayWhereInput {
  return seesAllWords(user) ? {} : { userId: user.id };
}

export function canEditWord(user: SessionUser, ownerId: string) {
  if (canWriteAll(user)) return true;
  return can(user, "words.write.own") && user.id === ownerId;
}

export function canViewWord(user: SessionUser, ownerId: string) {
  if (seesAllWords(user)) return true;
  return can(user, "words.read.own") && user.id === ownerId;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAll(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}
