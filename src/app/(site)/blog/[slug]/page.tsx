import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Disclaimer, PageHead, Prose } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  return { title: post?.title || "Journal" };
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: { author: { select: { name: true } } },
  });
  if (!post || !post.published) notFound();
  return (
    <article className="wrap narrow section">
      <PageHead kicker="Journal" title={post.title} lede={post.excerpt} />
      <p className="hint">{post.author?.name || "After Clinic"}{post.publishedAt ? ` · ${formatDay(post.publishedAt)}` : ""}</p>
      <Prose text={post.content} />
      <Disclaimer />
    </article>
  );
}
