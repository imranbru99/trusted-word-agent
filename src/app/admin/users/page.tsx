import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Accounts" };

export default async function UsersPage() {
  await requirePermission("users.read");
  const users = await prisma.user.findMany({
    orderBy: { name: "asc" },
    include: { role: { select: { name: true } } },
  });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Accounts</p>
        <h1>People who can sign in</h1>
        <p className="lede">This is the install account list, not a public directory.</p>
      </header>
      <Link className="btn btn-primary" href="/admin/users/new">New account</Link>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td><Link href={`/admin/users/${user.id}`}>{user.name}</Link></td>
                <td>{user.email}</td>
                <td>{user.role.name}</td>
                <td>{user.active ? "Open" : "Paused"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
