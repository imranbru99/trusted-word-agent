import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes on keeping a private one-word log, the card, and a CSV of dates and words.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div className="wrap page stack-lg">
      <PageIntro
        kicker="Journal"
        title="Notes on a private word."
        lede="Essays from this desk about keeping one mood word, leaving the stored name on the card, and reading a month without grading it."
      />
      <div className="stack">
        {posts.map((post) => (
          <article className="panel stack" key={post.id}>
            <p className="kicker">{post.publishedAt.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
            <h2>{post.title}</h2>
            <p>{post.excerpt}</p>
            <Link href={`/blog/${post.slug}`}>Continue</Link>
          </article>
        ))}
        {posts.length === 0 ? <p className="lede">The journal is empty.</p> : null}
      </div>
    </div>
  );
}
