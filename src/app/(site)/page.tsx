import Link from "next/link";
import { prisma } from "@/lib/db";
import { DESCRIPTION, PRODUCT } from "@/lib/types";

export default async function HomePage() {
  const [posts, plans, quotes] = await Promise.all([
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: PRODUCT,
    description: DESCRIPTION,
    applicationCategory: "LifestyleApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <div className="wrap-wide page stack-lg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="stack">
        <p className="kicker">Private one-word log</p>
        <h1>One word for the day.</h1>
        <p className="lede">
          Trusted Word keeps a single mood word for each day. A trusted adult name is stored as text on the same card. It is never emailed and never notified.
        </p>
        <div className="actions">
          <Link className="btn btn-primary" href="/register">
            Open a log
          </Link>
          <Link className="btn btn-ghost" href="/how-it-works">
            See how it works
          </Link>
        </div>
      </header>

      <section className="grid-2">
        <div className="stack">
          <p className="word-hero">quiet</p>
          <p className="muted">An ordinary word is a complete entry. The day does not need a paragraph.</p>
        </div>
        <article className="card-face">
          <p className="kicker">A sample card</p>
          <p>Word: quiet. Name on the card: a name you type.</p>
        </article>
      </section>

      <section className="grid-3">
        <article className="panel stack">
          <h2>One word</h2>
          <p>Each account stores one mood word for a day. Editing replaces that word. Tomorrow starts empty.</p>
        </article>
        <article className="panel stack">
          <h2>One card</h2>
          <p>TRUST_WORD files the word and the stored name in a single line. The name stays text on the card.</p>
        </article>
        <article className="panel stack">
          <h2>A quiet desk</h2>
          <p>No chat, no photos, no location, no directory of other people, and no direct messages.</p>
        </article>
      </section>

      {quotes.length ? (
        <section className="stack">
          <h2>Notes from readers</h2>
          <div className="grid-3">
            {quotes.map((quote) => (
              <blockquote className="panel" key={quote.id}>
                <p>{quote.quote}</p>
                <p className="muted">{quote.name} · {quote.role}</p>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}

      {posts.length ? (
        <section className="stack">
          <h2>From the journal</h2>
          <div className="grid-3">
            {posts.map((post) => (
              <article className="panel stack" key={post.id}>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <Link href={`/blog/${post.slug}`}>Read the note</Link>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {plans.length ? (
        <section className="stack">
          <h2>Included on this install</h2>
          <p className="muted">There is no checkout. The plans describe what the desk already holds.</p>
          <div className="grid-3">
            {plans.map((plan) => (
              <article className="panel stack" key={plan.id}>
                <h3>{plan.name}</h3>
                <p className="stat"><b>{plan.price}</b></p>
                <p>{plan.description}</p>
                <Link className="btn btn-ghost" href="/pricing">Read pricing</Link>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
