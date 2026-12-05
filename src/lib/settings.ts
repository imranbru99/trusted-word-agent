import { prisma } from "@/lib/db";
import { PRODUCT } from "@/lib/types";

export async function getSetting(key: string, fallback: string) {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function wordEnabled() {
  return (await getSetting("wordEnabled", "true")) === "true";
}

export async function publicBrand() {
  const companyName = (await getSetting("companyName", PRODUCT)).trim() || PRODUCT;
  const houseNote = await getSetting(
    "houseNote",
    "Each day stores one mood word. TRUST_WORD files that word and the stored name on the same card. The name is text. It is never emailed or notified.",
  );
  return { companyName, houseNote, wordEnabled: await wordEnabled() };
}
