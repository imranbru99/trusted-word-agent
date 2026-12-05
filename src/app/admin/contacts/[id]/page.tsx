import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Message" };

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <article className="stack">
      <p className="kicker">{message.email}</p>
      <h1>{message.subject}</h1>
      <p className="muted">{message.name} · {message.createdAt.toLocaleString("en-US")}</p>
      <p className="lede">{message.message}</p>
      <p>This message was not emailed.</p>
    </article>
  );
}
