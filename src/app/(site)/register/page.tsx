import type { Metadata } from "next";
import Link from "next/link";
import { FieldError, PageIntro } from "@/components/ui";
import { one } from "@/lib/paths";
import { register } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Open a log", alternates: { canonical: "/register" } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  return (
    <div className="wrap page stack">
      <PageIntro kicker="Register" title="Open a private log." lede="You will be a member. Add a card name later from your profile. Nothing is emailed." />
      <FieldError code={one(query.error)} />
      <form action={register} className="stack panel">
        <label className="field">
          <span>Name</span>
          <input name="name" autoComplete="name" required />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="field">
          <span>Password</span>
          <input name="password" type="password" autoComplete="new-password" required minLength={8} />
        </label>
        <label className="field">
          <span>Confirm password</span>
          <input name="confirm" type="password" autoComplete="new-password" required minLength={8} />
        </label>
        <button className="btn btn-primary" type="submit">Create account</button>
      </form>
      <p>Already have a log? <Link href="/login">Sign in</Link></p>
    </div>
  );
}
