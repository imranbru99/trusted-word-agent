import Link from "next/link";
import { publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  const brand = await publicBrand();
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Settings</p>
        <h1>This install</h1>
      </header>
      <section className="panel stack">
        <p>House name: {brand.companyName}</p>
        <p>wordEnabled: {brand.wordEnabled ? "true" : "false"}</p>
        <p>{brand.houseNote}</p>
        <p className="muted">Signed in as {user.email} · {user.role}</p>
      </section>
      <div className="actions">
        <Link className="btn btn-ghost" href="/profile">Edit profile</Link>
        <Link className="btn btn-ghost" href="/export">Export words</Link>
      </div>
    </div>
  );
}
