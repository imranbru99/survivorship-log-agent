"use server";

import { revalidatePath } from "next/cache";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { go } from "@/lib/redirects";
import { getCurrentUser, requirePermission } from "@/lib/session";
import { parseEmail, requireText, slugify, text } from "@/lib/validators";

function refreshContent() {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/pricing");
  revalidatePath("/admin");
}

export async function sendContact(formData: FormData) {
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = parseEmail(text(formData.get("email")));
  const practice = text(formData.get("practice")).slice(0, 120);
  const topic = text(formData.get("topic")) || "date-book";
  const message = requireText(text(formData.get("message")), "Message", 12, 2000);
  const allowed = new Set(["date-book", "pricing", "partnership", "other"]);
  if (!name.ok) go("/contact", "error", name.error);
  if (!email.ok) go("/contact", "error", email.error);
  if (!message.ok) go("/contact", "error", message.error);
  if (!allowed.has(topic)) go("/contact", "error", "Choose a topic from the list.");
  await prisma.contactMessage.create({
    data: { name: name.value, email: email.value, practice, topic, message: message.value },
  });
  const actor = await getCurrentUser();
  await writeAudit({
    userId: actor?.id,
    action: "contact.create",
    entityType: "ContactMessage",
    meta: { topic },
  });
  go("/contact", "notice", "Message received. We answer questions about the date book. This is not oncology care.");
}

export async function updateContact(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = text(formData.get("id"));
  const back = `/admin/contacts/${id}`;
  const status = text(formData.get("status"));
  const assigneeId = text(formData.get("assigneeId"));
  if (!["new", "read", "archived"].includes(status)) go(back, "error", "Status must be new, read, or archived.");
  const existing = await prisma.contactMessage.findUnique({ where: { id } });
  if (!existing) go("/admin/contacts", "error", "That message is gone.");
  let assignee: string | null = null;
  if (assigneeId) {
    const user = await prisma.user.findUnique({ where: { id: assigneeId } });
    if (!user) go(back, "error", "Choose a real assignee, or leave it blank.");
    assignee = user.id;
  }
  await prisma.contactMessage.update({ where: { id }, data: { status, assigneeId: assignee } });
  await writeAudit({ userId: actor.id, action: "contact.update", entityType: "ContactMessage", entityId: id, meta: { status } });
  go(back, "notice", "Message updated.");
}

export async function saveBlog(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = text(formData.get("id"));
  const back = id ? `/admin/blog/${id}` : "/admin/blog/new";
  const title = requireText(text(formData.get("title")), "Title", 4, 140);
  const excerpt = requireText(text(formData.get("excerpt")), "Excerpt", 12, 280);
  const content = requireText(text(formData.get("content")), "Body", 40, 8000);
  const slugInput = text(formData.get("slug"));
  const published = formData.get("published") === "on";
  if (!title.ok) go(back, "error", title.error);
  if (!excerpt.ok) go(back, "error", excerpt.error);
  if (!content.ok) go(back, "error", content.error);
  const slug = slugify(slugInput || title.value);
  if (!slug) go(back, "error", "The slug needs letters or numbers.");
  const clash = await prisma.blogPost.findFirst({ where: id ? { slug, NOT: { id } } : { slug } });
  if (clash) go(back, "error", "Another post already uses that slug.");
  const data = {
    title: title.value,
    excerpt: excerpt.value,
    content: content.value,
    slug,
    published,
    publishedAt: published ? new Date() : null,
    authorId: actor.id,
  };
  const post = id
    ? await prisma.blogPost.update({ where: { id }, data })
    : await prisma.blogPost.create({ data });
  await writeAudit({
    userId: actor.id,
    action: id ? "blog.update" : "blog.create",
    entityType: "BlogPost",
    entityId: post.id,
    meta: { slug },
  });
  refreshContent();
  go(`/admin/blog/${post.id}`, "notice", "Journal entry saved.");
}

export async function deleteBlog(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = text(formData.get("id"));
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) go("/admin/blog", "error", "That entry is already gone.");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit({ userId: actor.id, action: "blog.delete", entityType: "BlogPost", entityId: id, meta: { slug: post.slug } });
  refreshContent();
  go("/admin/blog", "notice", "Journal entry removed.");
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = text(formData.get("id"));
  const quote = requireText(text(formData.get("quote")), "Quote", 12, 400);
  const author = requireText(text(formData.get("author")), "Author", 2, 80);
  const role = requireText(text(formData.get("role")), "Role", 2, 80);
  const practice = requireText(text(formData.get("practice")), "Practice", 2, 80);
  const published = formData.get("published") === "on";
  if (!quote.ok) go("/admin/testimonials", "error", quote.error);
  if (!author.ok) go("/admin/testimonials", "error", author.error);
  if (!role.ok) go("/admin/testimonials", "error", role.error);
  if (!practice.ok) go("/admin/testimonials", "error", practice.error);
  const data = { quote: quote.value, author: author.value, role: role.value, practice: practice.value, published };
  if (id) await prisma.testimonial.update({ where: { id }, data });
  else await prisma.testimonial.create({ data });
  await writeAudit({ userId: actor.id, action: "testimonial.save", entityType: "Testimonial", entityId: id });
  refreshContent();
  go("/admin/testimonials", "notice", "Quote saved.");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = text(formData.get("id"));
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit({ userId: actor.id, action: "testimonial.delete", entityType: "Testimonial", entityId: id });
  refreshContent();
  go("/admin/testimonials", "notice", "Quote removed.");
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = text(formData.get("id"));
  const name = requireText(text(formData.get("name")), "Plan name", 2, 60);
  const description = requireText(text(formData.get("description")), "Description", 8, 240);
  const features = text(formData.get("features")).slice(0, 1000);
  const interval = text(formData.get("interval")) || "month";
  const price = Number(text(formData.get("priceCents")));
  const sortOrder = Number(text(formData.get("sortOrder")) || "0");
  const highlighted = formData.get("highlighted") === "on";
  const active = formData.get("active") === "on";
  if (!name.ok) go("/admin/pricing", "error", name.error);
  if (!description.ok) go("/admin/pricing", "error", description.error);
  if (!Number.isFinite(price) || price < 0 || price > 100000000) go("/admin/pricing", "error", "Enter a price in cents, zero or more.");
  if (!["month", "year"].includes(interval)) go("/admin/pricing", "error", "Interval must be month or year.");
  const slug = slugify(text(formData.get("slug")) || name.value);
  if (!slug) go("/admin/pricing", "error", "The slug needs letters or numbers.");
  const clash = await prisma.pricingPlan.findFirst({ where: id ? { slug, NOT: { id } } : { slug } });
  if (clash) go("/admin/pricing", "error", "Another plan already uses that slug.");
  const data = {
    name: name.value,
    slug,
    description: description.value,
    features,
    interval,
    priceCents: Math.round(price),
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
    highlighted,
    active,
  };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit({ userId: actor.id, action: "pricing.save", entityType: "PricingPlan", entityId: id, meta: { slug } });
  refreshContent();
  go("/admin/pricing", "notice", "Plan saved. There is no checkout on this site.");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = text(formData.get("id"));
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit({ userId: actor.id, action: "pricing.delete", entityType: "PricingPlan", entityId: id });
  refreshContent();
  go("/admin/pricing", "notice", "Plan removed.");
}

export async function saveMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = text(formData.get("id"));
  const filename = requireText(text(formData.get("filename")), "Filename", 3, 120);
  const mimeType = requireText(text(formData.get("mimeType")), "MIME type", 3, 80);
  const url = requireText(text(formData.get("url")), "URL", 1, 240);
  const alt = text(formData.get("alt")).slice(0, 180);
  const sizeRaw = Number(text(formData.get("sizeBytes")) || "0");
  if (!filename.ok) go("/admin/media", "error", filename.error);
  if (!mimeType.ok) go("/admin/media", "error", mimeType.error);
  if (!url.ok) go("/admin/media", "error", url.error);
  if (url.value.startsWith("//")) go("/admin/media", "error", "Use a site path or a full http(s) URL.");
  const data = {
    filename: filename.value,
    mimeType: mimeType.value,
    url: url.value,
    alt,
    sizeBytes: Number.isFinite(sizeRaw) && sizeRaw >= 0 ? Math.round(sizeRaw) : 0,
    uploadedById: actor.id,
  };
  if (id) await prisma.mediaAsset.update({ where: { id }, data });
  else await prisma.mediaAsset.create({ data });
  await writeAudit({ userId: actor.id, action: "media.save", entityType: "MediaAsset", entityId: id, meta: { filename: filename.value } });
  go("/admin/media", "notice", "Media note saved. The book stores a filename and a caption. It does not upload a file.");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = text(formData.get("id"));
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit({ userId: actor.id, action: "media.delete", entityType: "MediaAsset", entityId: id });
  go("/admin/media", "notice", "Media note removed.");
}
