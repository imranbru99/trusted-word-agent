import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ui";
import { prisma } from "@/lib/db";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) return { title: "Journal" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { title: post.title, description: post.excerpt, type: "article" },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();
  return (
    <article className="wrap page stack">
      <p className="kicker">{post.authorName} · {post.publishedAt.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
      <h1>{post.title}</h1>
      <p className="lede">{post.excerpt}</p>
      <ArticleBody content={post.content} />
      <p><Link href="/blog">All journal notes</Link></p>
    </article>
  );
}
