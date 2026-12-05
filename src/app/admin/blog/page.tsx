import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Journal admin" };

export default async function AdminBlogPage() {
  await requirePermission("blog.write");
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="kicker">Journal</p>
        <h1>Posts</h1>
      </header>
      <Link className="btn btn-primary" href="/admin/blog/new">New post</Link>
      {posts.map((post) => (
        <article className="panel" key={post.id}>
          <h2>{post.title}</h2>
          <p className="muted">{post.published ? "Published" : "Draft"} · {post.slug}</p>
          <Link href={`/admin/blog/${post.id}`}>Edit</Link>
        </article>
      ))}
    </div>
  );
}
