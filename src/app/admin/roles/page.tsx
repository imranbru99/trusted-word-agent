import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  await requireDesk();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { users: true, permissions: true } } } });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Roles</p>
        <h1>ADMIN, STAFF, USER</h1>
        <p className="lede">Staff can read this list. Only an admin can change permissions.</p>
      </header>
      {roles.map((role) => (
        <article className="panel" key={role.id}>
          <h2>{role.name}</h2>
          <p>{role.description}</p>
          <p className="muted">{role._count.users} accounts · {role._count.permissions} permissions</p>
          <Link href={`/admin/roles/${role.id}`}>Open</Link>
        </article>
      ))}
    </div>
  );
}
