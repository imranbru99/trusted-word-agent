"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueTrustWord, processDueJobs, requeueStuckJobs } from "@/lib/jobs";
import { can, isAdmin } from "@/lib/permissions";
import { parseCardName } from "@/lib/words";
import { requirePermission, requireUser } from "@/server/session";

const ROLES = ["ADMIN", "STAFF", "USER"] as const;

export async function createAccount(formData: FormData) {
  const actor = await requirePermission("users.write");
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const phone = String(formData.get("phone") || "").trim();
  const requestedRole = String(formData.get("roleName") || "USER");

  if (name.length < 2) redirect("/admin/users/new?error=name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/admin/users/new?error=emailform");
  if (password.length < 8) redirect("/admin/users/new?error=password");
  if (phone && !/^[0-9+().\-\s]{1,40}$/.test(phone)) redirect("/admin/users/new?error=phone");
  if (requestedRole !== "USER" && !isAdmin(actor)) redirect("/forbidden");

  const roleName = isAdmin(actor) && ROLES.includes(requestedRole as (typeof ROLES)[number]) ? requestedRole : "USER";
  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) redirect("/admin/users/new?error=role");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirect("/admin/users/new?error=email");

  const cardRaw = String(formData.get("cardName") || "");
  const parsedName = cardRaw.trim() ? parseCardName(cardRaw) : "";
  if (parsedName === null) redirect("/admin/users/new?error=card");
  const cardName = parsedName;

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      cardName,
      passwordHash: await bcrypt.hash(password, 10),
      roleId: role.id,
      active: true,
    },
  });
  await writeAudit(actor.id, "user.create", "User", user.id, `Created ${email} as ${role.name}.`);
  redirect(`/admin/users/${user.id}`);
}

export async function updateAccount(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = String(formData.get("id") || "");
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) redirect("/admin/users");

  const postedRole = String(formData.get("roleId") || "");
  if (postedRole && postedRole !== existing.roleId && !isAdmin(actor)) {
    await writeAudit(actor.id, "role.update.denied", "User", id, "Staff cannot edit roles.");
    redirect("/forbidden");
  }

  const name = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const password = String(formData.get("password") || "");
  const active = String(formData.get("active") || "") === "true";
  if (name.length < 2) redirect(`/admin/users/${id}?error=name`);
  if (phone && !/^[0-9+().\-\s]{1,40}$/.test(phone)) redirect(`/admin/users/${id}?error=phone`);
  if (password && password.length < 8) redirect(`/admin/users/${id}?error=password`);

  let roleId = existing.roleId;
  if (isAdmin(actor) && postedRole) {
    const nextRole = await prisma.role.findUnique({ where: { id: postedRole } });
    if (!nextRole || !ROLES.includes(nextRole.name as (typeof ROLES)[number])) {
      redirect(`/admin/users/${id}?error=role`);
    }
    if (existing.role.name === "ADMIN" && nextRole.name !== "ADMIN") {
      const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true, NOT: { id } } });
      if (admins < 1) redirect(`/admin/users/${id}?error=last`);
    }
    roleId = nextRole.id;
  }

  if (!active && existing.role.name === "ADMIN" && existing.active) {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true, NOT: { id } } });
    if (admins < 1) redirect(`/admin/users/${id}?error=last`);
  }

  let cardName = existing.cardName;
  if (isAdmin(actor)) {
    const cardRaw = String(formData.get("cardName") || "");
    if (cardRaw.trim()) {
      const parsed = parseCardName(cardRaw);
      if (!parsed) redirect(`/admin/users/${id}?error=card`);
      cardName = parsed;
    } else {
      cardName = "";
    }
  }

  await prisma.user.update({
    where: { id },
    data: {
      name,
      phone,
      active,
      roleId,
      cardName,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });
  await writeAudit(actor.id, "user.update", "User", id, `Updated ${existing.email}.`);
  redirect(`/admin/users/${id}?saved=1`);
}

export async function deleteAccount(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  if (!isAdmin(actor)) {
    await writeAudit(actor.id, "user.delete.denied", "User", id || null, "Staff cannot delete users.");
    redirect("/forbidden");
  }
  if (!can(actor, "users.delete")) redirect("/forbidden");
  if (actor.id === id) redirect(`/admin/users/${id}?error=self`);

  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) redirect("/admin/users");
  if (existing.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, NOT: { id } } });
    if (admins < 1) redirect(`/admin/users/${id}?error=last`);
  }

  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Removed account ${existing.email}.`);
  redirect("/admin/users");
}

export async function updateRole(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  if (!isAdmin(actor)) {
    await writeAudit(actor.id, "role.update.denied", "Role", id || null, "Staff cannot edit roles.");
    redirect("/forbidden");
  }
  if (!can(actor, "roles.write")) redirect("/forbidden");

  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles");
  const description = String(formData.get("description") || "").trim();
  if (description.length < 8) redirect(`/admin/roles/${id}?error=required`);

  const requested = formData.getAll("permission").map(String);
  const keys = role.name === "STAFF" ? requested.filter((key) => key !== "users.delete" && key !== "roles.write") : requested;
  const permissions = await prisma.permission.findMany({ where: { key: { in: keys } } });

  await prisma.role.update({ where: { id }, data: { description } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
  }
  await writeAudit(actor.id, "role.update", "Role", id, `Updated permissions for ${role.name}.`);
  redirect(`/admin/roles/${id}?saved=1`);
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = String(formData.get("companyName") || "").trim() || "Trusted Word";
  const houseNote = String(formData.get("houseNote") || "").trim();
  const enabled = formData.get("wordEnabled") === "true" ? "true" : "false";
  if (companyName.length > 80 || houseNote.length > 500) redirect("/admin/settings?error=long");

  await prisma.setting.upsert({
    where: { key: "companyName" },
    update: { value: companyName },
    create: { key: "companyName", value: companyName },
  });
  await prisma.setting.upsert({
    where: { key: "houseNote" },
    update: { value: houseNote },
    create: { key: "houseNote", value: houseNote },
  });
  await prisma.setting.upsert({
    where: { key: "wordEnabled" },
    update: { value: enabled },
    create: { key: "wordEnabled", value: enabled },
  });
  await writeAudit(actor.id, "settings.update", "Setting", "wordEnabled", `wordEnabled is ${enabled}.`);
  redirect("/admin/settings?saved=1");
}

export async function runDueJobs() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}.`,
  );
  redirect(`/admin/jobs?processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function enqueueWordJob(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const wordDayId = String(formData.get("wordDayId") || "");
  const day = await prisma.wordDay.findUnique({ where: { id: wordDayId } });
  if (!day) redirect("/admin/jobs?error=required");
  await enqueueTrustWord(wordDayId, actor.id);
  await writeAudit(actor.id, "job.queue", "WordDay", wordDayId, "Queued TRUST_WORD.");
  const next = String(formData.get("returnTo") || "/admin/jobs");
  redirect(next.startsWith("/admin") ? `${next.split("?")[0]}?queued=1` : "/admin/jobs?queued=1");
}

export async function requeueStuck() {
  const actor = await requirePermission("jobs.process");
  const count = await requeueStuckJobs();
  await writeAudit(actor.id, "job.requeue", "Job", null, `Requeued ${count} stuck jobs.`);
  redirect(`/admin/jobs?requeued=${count}`);
}
