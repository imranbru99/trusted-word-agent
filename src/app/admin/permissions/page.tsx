import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const permissions = await prisma.permission.findMany({
    orderBy: { key: "asc" },
    include: { roles: { include: { role: true } } },
  });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Permissions</p>
        <h1>What each key allows</h1>
      </header>
      {permissions.map((permission) => (
        <article className="panel" key={permission.id}>
          <h2>{permission.name}</h2>
          <p className="muted">{permission.key}</p>
          <p>{permission.description}</p>
          <p>Roles: {permission.roles.map((row) => row.role.name).join(", ") || "None"}</p>
        </article>
      ))}
    </div>
  );
}
