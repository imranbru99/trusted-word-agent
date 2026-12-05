import { saveWord } from "@/server/word-actions";

type AccountOption = { id: string; name: string; email: string };

export function WordForm({
  returnTo,
  day,
  word = "",
  sentence = "",
  id,
  accounts,
  ownerId,
}: {
  returnTo: string;
  day: string;
  word?: string;
  sentence?: string;
  id?: string;
  accounts?: AccountOption[];
  ownerId?: string;
}) {
  return (
    <form action={saveWord} className="stack">
      <input type="hidden" name="returnTo" value={returnTo} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      {accounts ? (
        <label className="field">
          <span>Account</span>
          <select name="userId" defaultValue={ownerId || accounts[0]?.id}>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name} ({account.email})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="field">
        <span>Day</span>
        <input type="date" name="dayKey" defaultValue={day} required />
      </label>
      <label className="field">
        <span>Mood word</span>
        <input name="word" defaultValue={word} required maxLength={41} autoComplete="off" placeholder="quiet" />
      </label>
      <label className="field">
        <span>Optional sentence</span>
        <textarea name="sentence" defaultValue={sentence} maxLength={400} placeholder="An ordinary line about the day." />
      </label>
      <p className="muted">One word for the day. A crisis sentence is not stored.</p>
      <button className="btn btn-primary" type="submit">
        Save word
      </button>
    </form>
  );
}
