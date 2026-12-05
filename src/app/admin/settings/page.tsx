import { FieldError, SavedNote } from "@/components/ui";
import { one } from "@/lib/paths";
import { publicBrand } from "@/lib/settings";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "House settings" };

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const brand = await publicBrand();
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Settings</p>
        <h1>wordEnabled</h1>
        <p className="lede">When the flag is off, TRUST_WORD does not write a card. Words already saved stay in the log.</p>
      </header>
      <SavedNote saved={one(query.saved)} />
      <FieldError code={one(query.error)} />
      <form action={saveSettings} className="stack panel">
        <label className="field"><span>House name</span><input name="companyName" defaultValue={brand.companyName} required /></label>
        <label className="field"><span>House note</span><textarea name="houseNote" defaultValue={brand.houseNote} /></label>
        <label className="check">
          <input type="checkbox" name="wordEnabled" value="true" defaultChecked={brand.wordEnabled} />
          <span>wordEnabled</span>
        </label>
        <button className="btn btn-primary" type="submit">Save settings</button>
      </form>
    </div>
  );
}
