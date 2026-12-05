import { one } from "@/lib/paths";
import { updateProfile } from "@/server/account-actions";
import { requireUser } from "@/server/session";
import { FieldError, SavedNote } from "@/components/ui";

export const metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Profile</p>
        <h1>Your account</h1>
        <p className="lede">The card name is stored as text. The next TRUST_WORD run can write it onto your latest card. Nothing is emailed.</p>
      </header>
      <SavedNote saved={one(query.saved)} />
      <FieldError code={one(query.error)} />
      <form action={updateProfile} className="stack panel">
        <label className="field">
          <span>Name</span>
          <input name="name" defaultValue={user.name} required />
        </label>
        <label className="field">
          <span>Email</span>
          <input value={user.email} readOnly />
        </label>
        <label className="field">
          <span>Phone</span>
          <input name="phone" defaultValue={user.phone} autoComplete="tel" />
        </label>
        <label className="field">
          <span>Name on the card</span>
          <input name="cardName" defaultValue={user.cardName} autoComplete="off" />
        </label>
        <label className="field">
          <span>New password</span>
          <input name="password" type="password" autoComplete="new-password" />
        </label>
        <button className="btn btn-primary" type="submit">Save profile</button>
      </form>
    </div>
  );
}
