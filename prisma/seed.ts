import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { isCrisisSentence } from "../src/lib/crisis";
import { dayKey } from "../src/lib/dates";
import { assertRefusedSentenceNotWritten } from "../src/lib/guard";
import { processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { filedLine } from "../src/lib/words";
import { JOURNAL } from "./journal";

const FILED = filedLine("quiet", "Rafi Ahmed");

async function main() {
  await prisma.job.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.wordCard.deleteMany();
  await prisma.wordDay.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.paper.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Trusted Word install, including role permissions, account deletion, and the wordEnabled flag.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "House desk. Edit words, run TRUST_WORD, and manage the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal word log. Store one mood word a day and read your own card.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@trustedword.test",
      passwordHash: adminHash,
      name: "Leila Rahman",
      roleId: adminRole.id,
      cardName: "",
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@trustedword.test",
      passwordHash: staffHash,
      name: "Yusuf Karim",
      roleId: staffRole.id,
      cardName: "",
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@trustedword.test",
      passwordHash: userHash,
      name: "Nabila Chowdhury",
      roleId: userRole.id,
      cardName: "Rafi Ahmed",
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Trusted Word" },
      { key: "wordEnabled", value: "true" },
      {
        key: "houseNote",
        value:
          "Each day stores one mood word. TRUST_WORD files that word and the stored name on the same card. The name is text. It is never emailed or notified.",
      },
    ],
  });

  await prisma.blogPost.createMany({
    data: JOURNAL.map((post) => ({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      published: true,
      authorName: "Trusted Word",
      publishedAt: post.publishedAt,
    })),
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Hana Q.",
        role: "Teacher",
        quote: "I kept the word quiet for a Tuesday and did not explain it. The card held a name and nothing was sent.",
        sortOrder: 1,
        published: true,
      },
      {
        name: "Omar S.",
        role: "Archivist",
        quote: "One word is small enough to finish. The export is a list of dates and words, which is all I wanted on paper.",
        sortOrder: 2,
        published: true,
      },
      {
        name: "Priya N.",
        role: "Editor",
        quote: "The desk does not ask me to score the day. If I skip a day, the calendar stays empty.",
        sortOrder: 3,
        published: true,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "House",
        price: "Included",
        period: "on this install",
        description: "One person, one card name, and one mood word for each day.",
        features: "One mood word each day\nA name stored as text\nCSV of date and word\nDark and light",
        highlighted: true,
        sortOrder: 1,
      },
      {
        name: "Desk",
        price: "Included",
        period: "on this install",
        description: "A staff desk for the same install. There is no checkout.",
        features: "TRUST_WORD queue\nwordEnabled flag\nAccount roles\nNo checkout",
        highlighted: false,
        sortOrder: 2,
      },
      {
        name: "Archive",
        price: "Included",
        period: "on this install",
        description: "Read the words later without turning them into a grade.",
        features: "Month calendar\nSeven-day view\nKept ordinary sentences\nPrintable card",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.paper.createMany({
    data: [
      {
        name: "Soft green",
        label: "paper:soft-green",
        note: "The card ground is a pale green with a wide margin and no photograph.",
      },
      {
        name: "Large type",
        label: "paper:large-type",
        note: "The word is set large enough to read across a table.",
      },
      {
        name: "Same card",
        label: "paper:same-card",
        note: "The word and the stored name are filed in one line.",
      },
    ],
  });

  const today = dayKey();
  const wordDay = await prisma.wordDay.create({
    data: {
      userId: member.id,
      dayKey: today,
      word: "quiet",
      keptSentence: "",
      sentenceRefused: false,
    },
  });

  await prisma.job.create({
    data: {
      type: "TRUST_WORD",
      payload: JSON.stringify({ wordDayId: wordDay.id }),
      status: "pending",
      createdById: admin.id,
    },
  });

  const summary = await processDueJobs();
  if (summary.completed !== 1 || summary.failed !== 0) {
    throw new Error(`TRUST_WORD did not complete cleanly (${summary.completed} completed, ${summary.failed} failed).`);
  }

  const card = await prisma.wordCard.findUnique({ where: { wordDayId: wordDay.id } });
  const storedUser = await prisma.user.findUnique({ where: { email: "user@trustedword.test" } });
  const flag = await prisma.setting.findUnique({ where: { key: "wordEnabled" } });
  const job = await prisma.job.findFirst({ where: { type: "TRUST_WORD" } });
  const notices = await prisma.notice.findMany();
  const words = await prisma.wordDay.findMany();

  if (!card || card.line !== FILED) throw new Error(`Filed line mismatch: ${card?.line ?? "missing"}`);
  if (storedUser?.cardName !== "Rafi Ahmed") throw new Error("The stored adult name was not Rafi Ahmed.");
  if (words.length !== 1 || words[0]?.word !== "quiet" || words[0]?.keptSentence !== "") {
    throw new Error("Seed did not keep a single ordinary word.");
  }
  if (flag?.value !== "true") throw new Error("wordEnabled was not true.");
  if (job?.status !== "completed" || job.result !== FILED) throw new Error("TRUST_WORD result did not match the card.");
  for (const notice of notices) {
    if (notice.title.includes("Rafi Ahmed") || notice.body.includes("Rafi Ahmed")) {
      throw new Error("The stored name was notified.");
    }
  }
  for (const phrase of ["kill myself", "suicide", "want to die", "end my life"]) {
    if (!isCrisisSentence(phrase)) throw new Error("Crisis check failed.");
  }
  await assertRefusedSentenceNotWritten();

  console.log(`Seeded word quiet for ${today}. Card: ${card.line}`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
