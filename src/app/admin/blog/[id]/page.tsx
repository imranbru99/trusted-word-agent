import { notFound } from "next/navigation";
import { FieldError, SavedNote } from "@/components/ui";
import { prisma } from "@/lib/db";
import { one } from "@/lib/paths";
import { deletePost, savePost } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit post" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div className="stack">
      <h1>Edit post</h1>
      <SavedNote saved={one(query.saved)} />
      <FieldError code={one(query.error)} />
      <form action={savePost} className="stack panel">
        <input type="hidden" name="id" value={post.id} />
        <label className="field"><span>Title</span><input name="title" defaultValue={post.title} required /></label>
        <label className="field"><span>Slug</span><input name="slug" defaultValue={post.slug} /></label>
        <label className="field"><span>Excerpt</span><textarea name="excerpt" defaultValue={post.excerpt} required /></label>
        <label className="field"><span>Body</span><textarea name="content" defaultValue={post.content} required /></label>
        <label className="field"><span>Author</span><input name="authorName" defaultValue={post.authorName} /></label>
        <label className="check"><input type="checkbox" name="published" value="true" defaultChecked={post.published} /><span>Published</span></label>
        <button className="btn btn-primary" type="submit">Save post</button>
      </form>
      <form action={deletePost}>
        <input type="hidden" name="id" value={post.id} />
        <button className="btn btn-quiet" type="submit">Delete post</button>
      </form>
    </div>
  );
}
