import Link from "next/link";
import { formatDay } from "@/lib/dates";

export type WordRow = {
  id: string;
  dayKey: string;
  word: string;
  sentenceRefused: boolean;
  user?: { email: string; name: string };
  card?: { id: string } | null;
};

export function WordTable({
  rows,
  showAccount,
  base,
}: {
  rows: WordRow[];
  showAccount: boolean;
  base: "/words" | "/admin/words";
}) {
  if (rows.length === 0) return <p className="lede">No word is stored yet.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Word</th>
            {showAccount ? <th>Account</th> : null}
            <th>Card</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`${base}/${row.id}`}>{formatDay(row.dayKey)}</Link>
              </td>
              <td className="word-cell">{row.word}</td>
              {showAccount ? <td>{row.user?.email}</td> : null}
              <td>{row.card ? "Filed" : "Waiting"}{row.sentenceRefused ? " · sentence not stored" : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
