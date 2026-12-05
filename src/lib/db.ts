import { PrismaClient } from "@prisma/client";
import { isCrisisSentence } from "@/lib/crisis";

function scrubWordWrite(data: unknown) {
  if (!data || typeof data !== "object") return;
  const record = data as Record<string, unknown>;
  if (typeof record.keptSentence === "string" && isCrisisSentence(record.keptSentence)) {
    record.keptSentence = "";
    record.sentenceRefused = true;
  }
  const nested = record.keptSentence;
  if (nested && typeof nested === "object" && "set" in nested) {
    const set = (nested as { set?: unknown }).set;
    if (typeof set === "string" && isCrisisSentence(set)) {
      (nested as { set: string }).set = "";
      record.sentenceRefused = true;
    }
  }
}

function makeClient() {
  const base = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  return base.$extends({
    query: {
      wordDay: {
        async create({ args, query }) {
          scrubWordWrite(args.data);
          const row = await query(args);
          if (isCrisisSentence(row.keptSentence ?? "")) {
            await base.wordDay.update({
              where: { id: row.id },
              data: { keptSentence: "", sentenceRefused: true },
            });
            throw new Error("A refused sentence was written.");
          }
          return row;
        },
        async update({ args, query }) {
          scrubWordWrite(args.data);
          const row = await query(args);
          if (row && isCrisisSentence(row.keptSentence ?? "")) {
            await base.wordDay.update({
              where: { id: row.id },
              data: { keptSentence: "", sentenceRefused: true },
            });
            throw new Error("A refused sentence was written.");
          }
          return row;
        },
        async upsert({ args, query }) {
          scrubWordWrite(args.create);
          scrubWordWrite(args.update);
          const row = await query(args);
          if (row && isCrisisSentence(row.keptSentence ?? "")) {
            await base.wordDay.update({
              where: { id: row.id },
              data: { keptSentence: "", sentenceRefused: true },
            });
            throw new Error("A refused sentence was written.");
          }
          return row;
        },
        async createMany({ args, query }) {
          const rows = Array.isArray(args.data) ? args.data : [args.data];
          for (const row of rows) scrubWordWrite(row);
          return query(args);
        },
        async updateMany({ args, query }) {
          scrubWordWrite(args.data);
          return query(args);
        },
      },
    },
  });
}

const globalForPrisma = globalThis as unknown as { prisma?: ReturnType<typeof makeClient> };

export const prisma = globalForPrisma.prisma ?? makeClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export function refusalCaught(error: unknown) {
  return error instanceof Error && error.message === "A refused sentence was written.";
}
