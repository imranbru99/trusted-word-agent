import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage() {
  await requirePermission("messages.read");
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Messages</p>
        <h1>Contact form</h1>
        <p className="lede">Saved on this desk. Replies are not emailed from here.</p>
      </header>
      {messages.length === 0 ? <p>No messages yet.</p> : null}
      {messages.map((message) => (
        <article className="panel" key={message.id}>
          <h2>{message.subject}</h2>
          <p className="muted">{message.name} · {message.email}</p>
          <Link href={`/admin/contacts/${message.id}`}>Read</Link>
        </article>
      ))}
    </div>
  );
}
