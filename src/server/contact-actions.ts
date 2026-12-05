"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/server/session";

export async function sendContact(formData: FormData) {
  if (String(formData.get("company") || "").trim()) redirect("/contact?sent=1");

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const subject = String(formData.get("subject") || "").trim();
  const message = String(formData.get("message") || "").trim();
  if (name.length < 2 || subject.length < 3 || message.length < 8) redirect("/contact?error=required");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/contact?error=emailform");
  if (message.length > 4000 || subject.length > 140) redirect("/contact?error=long");

  const user = await getSessionUser();
  const saved = await prisma.contactMessage.create({
    data: { name, email, subject, message, userId: user?.id },
  });
  await writeAudit(user?.id ?? null, "contact.create", "ContactMessage", saved.id, "Saved a contact message. Nothing was emailed.");
  redirect("/contact?sent=1");
}
