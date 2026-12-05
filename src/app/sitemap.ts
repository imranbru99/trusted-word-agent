import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

const PATHS = [
  "",
  "/about",
  "/how-it-works",
  "/the-card",
  "/features",
  "/choosing-a-word",
  "/pricing",
  "/blog",
  "/faq",
  "/contact",
  "/privacy",
  "/terms",
  "/disclaimer",
  "/accessibility",
  "/login",
  "/register",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  const now = new Date();
  const entries: MetadataRoute.Sitemap = PATHS.map((path) => ({
    url: `${base}${path || "/"}`,
    lastModified: now,
  }));
  try {
    const posts = await prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
    for (const post of posts) {
      entries.push({ url: `${base}/blog/${post.slug}`, lastModified: post.updatedAt });
    }
  } catch {
    return entries;
  }
  return entries;
}
