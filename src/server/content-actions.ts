"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export async function savePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const title = String(formData.get("title") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const authorName = String(formData.get("authorName") || "").trim() || "Trusted Word";
  const slugInput = String(formData.get("slug") || "").trim();
  const published = formData.get("published") === "true";
  if (title.length < 4 || excerpt.length < 12 || content.length < 40) {
    redirect(id ? `/admin/blog/${id}?error=required` : "/admin/blog/new?error=required");
  }
  const slug = slugify(slugInput || title);
  const data = { title, excerpt, content, authorName, slug, published };

  if (id) {
    const clash = await prisma.blogPost.findFirst({ where: { slug, NOT: { id } } });
    if (clash) redirect(`/admin/blog/${id}?error=email`);
    await prisma.blogPost.update({ where: { id }, data });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, title);
    redirect(`/admin/blog/${id}?saved=1`);
  }

  const clash = await prisma.blogPost.findUnique({ where: { slug } });
  if (clash) redirect("/admin/blog/new?error=email");
  const post = await prisma.blogPost.create({ data });
  await writeAudit(actor.id, "blog.create", "BlogPost", post.id, title);
  redirect(`/admin/blog/${post.id}?saved=1`);
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, "Removed a journal post.");
  redirect("/admin/blog");
}

export async function saveQuote(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const role = String(formData.get("role") || "").trim();
  const quote = String(formData.get("quote") || "").trim();
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const published = formData.get("published") === "true";
  if (name.length < 2 || quote.length < 12) redirect("/admin/testimonials?error=required");
  const data = { name, role, quote, published, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
  } else {
    await prisma.testimonial.create({ data });
  }
  await writeAudit(actor.id, "quote.save", "Testimonial", id || null, name);
  redirect("/admin/testimonials?saved=1");
}

export async function deleteQuote(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "quote.delete", "Testimonial", id, "Removed a quote.");
  redirect("/admin/testimonials");
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const price = String(formData.get("price") || "").trim();
  const period = String(formData.get("period") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const features = String(formData.get("features") || "").trim();
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const highlighted = formData.get("highlighted") === "true";
  if (name.length < 2 || price.length < 2 || description.length < 8) redirect("/admin/pricing?error=required");
  const data = {
    name,
    price,
    period: period || "on this install",
    description,
    features,
    highlighted,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit(actor.id, "plan.save", "PricingPlan", id || null, name);
  redirect("/admin/pricing?saved=1");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Removed a pricing plan.");
  redirect("/admin/pricing");
}

export async function savePaper(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const label = String(formData.get("label") || "").trim().toLowerCase();
  const note = String(formData.get("note") || "").trim();
  if (name.length < 2 || !/^[a-z0-9:-]{3,40}$/.test(label) || note.length < 8) {
    redirect("/admin/papers?error=required");
  }
  if (id) {
    const clash = await prisma.paper.findFirst({ where: { label, NOT: { id } } });
    if (clash) redirect("/admin/papers?error=email");
    await prisma.paper.update({ where: { id }, data: { name, label, note } });
  } else {
    const clash = await prisma.paper.findUnique({ where: { label } });
    if (clash) redirect("/admin/papers?error=email");
    await prisma.paper.create({ data: { name, label, note } });
  }
  await writeAudit(actor.id, "paper.save", "Paper", id || label, name);
  redirect("/admin/papers?saved=1");
}

export async function deletePaper(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.paper.delete({ where: { id } });
  await writeAudit(actor.id, "paper.delete", "Paper", id, "Removed a paper description.");
  redirect("/admin/papers");
}
