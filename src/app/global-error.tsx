"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", background: "#f3f7f2", color: "#17261d", fontFamily: "Georgia, serif", padding: "8rem 1.5rem" }}>
        <p style={{ letterSpacing: "0.12em", fontSize: "0.9rem" }}>TRUSTED WORD</p>
        <h1 style={{ fontSize: "4rem", fontWeight: 500, margin: "1rem 0" }}>Something broke.</h1>
        <p style={{ fontSize: "1.4rem", maxWidth: "36rem" }}>The desk could not finish loading. You can try again.</p>
        <button
          type="button"
          onClick={() => reset()}
          style={{ marginTop: "2rem", fontSize: "1.1rem", padding: "0.85rem 1.3rem", borderRadius: 999, border: 0, background: "#2c6848", color: "#f4faf6" }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
