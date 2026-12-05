import { FieldError, PageIntro } from "@/components/ui";
import { one } from "@/lib/paths";
import { savePost } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New post" };

export default async function NewPostPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  return (
    <div className="stack">
      <PageIntro kicker="Journal" title="Write a note." />
      <FieldError code={one(query.error)} />
      <PostForm />
    </div>
  );
}

function PostForm() {
  return (
    <form action={savePost} className="stack panel">
      <label className="field"><span>Title</span><input name="title" required /></label>
      <label className="field"><span>Slug</span><input name="slug" /></label>
      <label className="field"><span>Excerpt</span><textarea name="excerpt" required /></label>
      <label className="field"><span>Body</span><textarea name="content" required /></label>
      <label className="field"><span>Author</span><input name="authorName" defaultValue="Trusted Word" /></label>
      <label className="check"><input type="checkbox" name="published" value="true" defaultChecked /><span>Published</span></label>
      <button className="btn btn-primary" type="submit">Save post</button>
    </form>
  );
}
