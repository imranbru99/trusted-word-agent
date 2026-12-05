"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { safeNext } from "@/lib/paths";

export async function login(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const next = safeNext(String(formData.get("next") || "/today"));
  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  const match = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !match) redirect("/login?error=auth");
  if (!user.active) redirect("/login?error=paused");
  if (user.role.name !== "ADMIN" && user.role.name !== "STAFF" && user.role.name !== "USER") {
    redirect("/login?error=auth");
  }

  const token = await signSession({ sub: user.id, email: user.email, role: user.role.name });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  await writeAudit(user.id, "auth.login", "User", user.id, "Signed in.");
  redirect(next);
}

export async function logout() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/");
}

export async function register(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  if (name.length < 2) redirect("/register?error=name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/register?error=emailform");
  if (password.length < 8) redirect("/register?error=password");
  if (password !== confirm) redirect("/register?error=match");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirect("/register?error=email");
  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role) redirect("/register?error=role");

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      roleId: role.id,
      cardName: "",
    },
  });
  const token = await signSession({ sub: user.id, email: user.email, role: "USER" });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  await writeAudit(user.id, "auth.register", "User", user.id, "Opened a private word log.");
  redirect("/today");
}
