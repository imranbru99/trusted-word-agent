import { notFound } from "next/navigation";
import { FieldError, SavedNote } from "@/components/ui";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { isAdmin } from "@/lib/permissions";
import { deleteAccount, updateAccount } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Account" };

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  const admin = isAdmin(actor);
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">{user.role.name}</p>
        <h1>{user.name}</h1>
        <p className="lede">{user.email}</p>
      </header>
      <SavedNote saved={one(query.saved)} />
      <FieldError code={one(query.error)} />
      <form action={updateAccount} className="stack panel">
        <input type="hidden" name="id" value={user.id} />
        <label className="field"><span>Name</span><input name="name" defaultValue={user.name} required /></label>
        <label className="field"><span>Phone</span><input name="phone" defaultValue={user.phone} /></label>
        {admin ? (
          <label className="field">
            <span>Role</span>
            <select name="roleId" defaultValue={user.roleId}>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </label>
        ) : (
          <p>Role: {user.role.name}. Staff cannot edit roles.</p>
        )}
        {admin ? (
          <label className="field"><span>Name on the card</span><input name="cardName" defaultValue={user.cardName} /></label>
        ) : (
          <p className="muted">The card name stays with the member and an admin.</p>
        )}
        <label className="check">
          <input type="checkbox" name="active" value="true" defaultChecked={user.active} />
          <span>Account is open</span>
        </label>
        <label className="field"><span>New password</span><input name="password" type="password" /></label>
        <button className="btn btn-primary" type="submit">Save account</button>
      </form>
      {admin ? (
        <form action={deleteAccount}>
          <input type="hidden" name="id" value={user.id} />
          <button className="btn btn-quiet" type="submit">Delete account</button>
        </form>
      ) : (
        <p>Staff cannot delete users.</p>
      )}
    </div>
  );
}
