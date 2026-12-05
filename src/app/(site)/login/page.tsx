import type { Metadata } from "next";
import Link from "next/link";
import { FieldError, PageIntro } from "@/components/ui";
import { one, safeNext } from "@/lib/paths";
import { login } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Sign in", alternates: { canonical: "/login" } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const next = safeNext(one(query.next) || "/today");
  return (
    <div className="wrap page stack">
      <PageIntro kicker="Sign in" title="Return to your word." lede="Use the email and password for this install. The session cookie is httpOnly." />
      <FieldError code={one(query.error)} />
      <form action={login} className="stack panel">
        <input type="hidden" name="next" value={next} />
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="field">
          <span>Password</span>
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button className="btn btn-primary" type="submit">Sign in</button>
      </form>
      <p>New here? <Link href="/register">Open a log</Link></p>
    </div>
  );
}
