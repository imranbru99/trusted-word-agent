# Trusted Word

Trusted Word is a private one-word log. Each day stores one mood word. A trusted adult name is stored as text on the same card. `TRUST_WORD` files that word and the stored name in one line: `Word: quiet. Name on the card: Rafi Ahmed.`

The name is never emailed and never notified. There is no chat, no photo upload, no location, no directory of other people, and no direct messages. An optional ordinary sentence can stay with the day. A crisis sentence is not written. The page then shows only: You matter. Contact local emergency services. US 988.

The `wordEnabled` flag controls filing. When the flag is off, `TRUST_WORD` records a skip and does not write the card. The mood word remains.

Staff can run the desk. Server actions refuse role edits and account deletion unless the role is admin.

Website: https://imrandev.bd

## Features

- **One word a day.** A unique day on your account holds one mood word. The calendar shows the word in large type, and empty days stay empty.
- **TRUST_WORD.** The job files the word and the stored name on one card. Run it from the admin button or with npm run jobs.
- **wordEnabled.** The house flag allows or pauses card filing. Words can still be saved while the flag is off.
- **Optional sentence.** An ordinary sentence can stay with the day. A crisis sentence is not written.
- **CSV.** Download date and mood word only. The name and any sentence stay off the file.
- **Roles.** Admin, staff, and member. Staff cannot edit roles or delete users. The server actions enforce that.
- **Dark and light.** A soft green desk in both themes, with large type and wide margins.
- **In-app notices.** The desk can tell you that a card was filed. Nothing is emailed.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma, SQLite at `prisma/dev.db`, bcryptjs, and jose HS256 sessions in an httpOnly cookie. Roles are ADMIN, STAFF, and USER. Background work is a row in the `Job` table.

## Setup

```bash
cd apps/trusted-word-agent
npm install
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Copy `.env.example` to `.env` if you do not already have one. `JWT_SECRET` must be at least 32 characters. `DATABASE_URL` points at `file:./dev.db`.

Process the queue without the admin button:

```bash
npm run jobs
```

The admin overview and the jobs page both include **Run due jobs**.

## Sign in

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@trustedword.test | Admin12345! |
| Staff | staff@trustedword.test | Staff12345! |
| Member | user@trustedword.test | User12345! |

The member log is seeded with the mood word `quiet` and the card name `Rafi Ahmed`. The filed line uses those two strings. No crisis sentence is seeded. `wordEnabled` is true.

A CSV download has two columns only: `date` and `word`.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
