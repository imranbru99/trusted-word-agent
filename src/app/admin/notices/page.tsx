import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNoticesPage() {
  await requirePermission("notices.read");
  const notices = await prisma.notice.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { user: { select: { email: true } } },
  });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Notices</p>
        <h1>In-app notes</h1>
        <p className="lede">Notices stay inside the desk. They are not email.</p>
      </header>
      {notices.length === 0 ? <p>No notices yet.</p> : null}
      {notices.map((notice) => (
        <article className="panel" key={notice.id}>
          <h2>{notice.title}</h2>
          <p>{notice.body}</p>
          <p className="muted">{notice.user.email} · {notice.read ? "Read" : "New"}</p>
        </article>
      ))}
    </div>
  );
}
