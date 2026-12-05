import { FieldError, PageIntro } from "@/components/ui";
import { one } from "@/lib/paths";
import { isAdmin } from "@/lib/permissions";
import { createAccount } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const actor = await requirePermission("users.write");
  const query = await searchParams;
  return (
    <div className="stack">
      <PageIntro kicker="Accounts" title="Create an account." lede="Staff can create a member. Only an admin can assign staff or admin." />
      <FieldError code={one(query.error)} />
      <form action={createAccount} className="stack panel">
        <label className="field"><span>Name</span><input name="name" required /></label>
        <label className="field"><span>Email</span><input name="email" type="email" required /></label>
        <label className="field"><span>Phone</span><input name="phone" /></label>
        <label className="field"><span>Password</span><input name="password" type="password" required minLength={8} /></label>
        {isAdmin(actor) ? (
          <label className="field">
            <span>Role</span>
            <select name="roleName" defaultValue="USER">
              <option value="USER">USER</option>
              <option value="STAFF">STAFF</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>
        ) : null}
        {isAdmin(actor) ? (
          <label className="field"><span>Name on the card</span><input name="cardName" /></label>
        ) : null}
        <button className="btn btn-primary" type="submit">Create account</button>
      </form>
    </div>
  );
}
