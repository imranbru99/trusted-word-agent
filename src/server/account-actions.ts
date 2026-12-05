"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueTrustWord } from "@/lib/jobs";
import { parseCardName } from "@/lib/words";
import { requireUser } from "@/server/session";

export async function updateProfile(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const cardRaw = String(formData.get("cardName") || "");
  const password = String(formData.get("password") || "");

  if (name.length < 2 || name.length > 80) redirect("/profile?error=name");
  if (phone && !/^[0-9+().\-\s]{1,40}$/.test(phone)) redirect("/profile?error=phone");
  const parsedName = cardRaw.trim() ? parseCardName(cardRaw) : "";
  if (parsedName === null) redirect("/profile?error=card");
  const cardName = parsedName;
  if (password && password.length < 8) redirect("/profile?error=password");

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      phone,
      cardName,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });

  if (cardName && cardName !== user.cardName) {
    const latest = await prisma.wordDay.findFirst({
      where: { userId: user.id },
      orderBy: { dayKey: "desc" },
    });
    if (latest) await enqueueTrustWord(latest.id, user.id);
  }

  await writeAudit(user.id, "profile.update", "User", user.id, "Updated the private profile. The stored name was not emailed.");
  redirect("/profile?saved=1");
}

export async function markNoticesRead() {
  const user = await requireUser();
  await prisma.notice.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  redirect("/notices");
}
