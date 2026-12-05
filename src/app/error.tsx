"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Trusted Word</p>
      <h1>This page did not load.</h1>
      <p className="lede">The desk hit a problem before it could show this view.</p>
      <button type="button" className="btn btn-primary" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
