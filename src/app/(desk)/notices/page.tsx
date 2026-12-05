import { prisma } from "@/lib/db";
import { markNoticesRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NoticesPage() {
  const user = await requireUser();
  const notices = await prisma.notice.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">In app</p>
        <h1>Notices</h1>
        <p className="lede">These stay on your desk. They are not email, and they do not contact the name on your card.</p>
      </header>
      {notices.some((notice) => !notice.read) ? (
        <form action={markNoticesRead}>
          <button className="btn btn-ghost" type="submit">Mark all read</button>
        </form>
      ) : null}
      {notices.length === 0 ? <p className="lede">No notices yet.</p> : null}
      {notices.map((notice) => (
        <article className="panel" key={notice.id}>
          <h2>{notice.title}</h2>
          <p>{notice.body}</p>
          <p className="muted">{notice.read ? "Read" : "New"} · {notice.createdAt.toLocaleString("en-US")}</p>
        </article>
      ))}
    </div>
  );
}
