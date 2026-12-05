import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Trusted Word</p>
      <h1>That page is not on this desk.</h1>
      <p className="lede">The address does not match a public page, a word, or a card.</p>
      <Link className="btn btn-primary" href="/">
        Back to the start
      </Link>
    </main>
  );
}
