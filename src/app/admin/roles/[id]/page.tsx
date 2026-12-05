import { notFound } from "next/navigation";
import { FieldError, SavedNote } from "@/components/ui";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { isAdmin } from "@/lib/permissions";
import { updateRole } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Role" };

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: { include: { permission: true } } },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const held = new Set(role.permissions.map((row) => row.permission.key));
  const admin = isAdmin(actor);
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Role</p>
        <h1>{role.name}</h1>
        {!admin ? <p className="lede">Role permissions are read only for staff.</p> : null}
      </header>
      <SavedNote saved={one(query.saved)} />
      <FieldError code={one(query.error)} />
      {admin ? (
        <form action={updateRole} className="stack panel">
          <input type="hidden" name="id" value={role.id} />
          <label className="field">
            <span>Description</span>
            <textarea name="description" defaultValue={role.description} />
          </label>
          {permissions.map((permission) => {
            const locked = role.name === "STAFF" && (permission.key === "users.delete" || permission.key === "roles.write");
            return (
              <label className="check" key={permission.id}>
                <input type="checkbox" name="permission" value={permission.key} defaultChecked={held.has(permission.key)} disabled={locked} />
                <span>{permission.name}{locked ? " · staff cannot hold this" : ""}</span>
              </label>
            );
          })}
          <button className="btn btn-primary" type="submit">Save role</button>
        </form>
      ) : (
        <ul>
          {permissions.map((permission) => (
            <li key={permission.id}>{held.has(permission.key) ? "Held" : "Not held"} · {permission.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
