import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const PATHS = [
  "",
  "/about",
  "/features",
  "/how-it-works",
  "/near",
  "/examples",
  "/pricing",
  "/faq",
  "/blog",
  "/contact",
  "/privacy",
  "/terms",
  "/disclaimer",
  "/accessibility",
  "/login",
  "/register",
  "/server-error",
  "/forbidden",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const entries: MetadataRoute.Sitemap = PATHS.map((path) => ({
    url: `${base}${path || "/"}`,
    lastModified: new Date(),
  }));
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
  });
  for (const post of posts) {
    entries.push({ url: `${base}/blog/${post.slug}`, lastModified: post.updatedAt });
  }
  return entries;
}
