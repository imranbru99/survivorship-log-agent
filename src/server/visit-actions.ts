"use server";

import { revalidatePath } from "next/cache";
import { hasPerm } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { DISCLAIMER, JOB_VISIT_NEAR } from "@/lib/constants";
import { enqueueJob, processPendingJobs } from "@/lib/jobs";
import { prisma } from "@/lib/prisma";
import { go } from "@/lib/redirects";
import { requireUser } from "@/lib/session";
import { parseDay, parseStatus, parseSymptomWord, requireText, safeReturn, text } from "@/lib/validators";

function refresh() {
  revalidatePath("/desk");
  revalidatePath("/admin");
  revalidatePath("/me");
}

async function requireWriter() {
  const user = await requireUser();
  if (!hasPerm(user, "visits.write")) {
    go("/me", "error", "The desk stores follow-up dates and symptom words.");
  }
  return user;
}

async function runVisitNear(userId: string) {
  await enqueueJob(JOB_VISIT_NEAR, { requestedBy: userId }, userId);
  return processPendingJobs();
}

async function holderOrNull(raw: string, back: string) {
  if (!raw) return null;
  const holder = await prisma.user.findUnique({ where: { id: raw } });
  if (!holder || !holder.active) go(back, "error", "Choose an active person, or leave the field unassigned.");
  return holder.id;
}

export async function createVisit(formData: FormData) {
  const user = await requireWriter();
  const back = safeReturn(text(formData.get("returnTo")), "/desk/visits/new");
  const label = requireText(text(formData.get("label")), "Card label", 2, 120);
  const visitOn = parseDay(text(formData.get("visitOn")));
  const symptom = parseSymptomWord(text(formData.get("symptomWord")));
  const status = parseStatus(text(formData.get("status")) || "scheduled");
  const note = text(formData.get("note")).slice(0, 2000);
  if (!label.ok) go(back, "error", label.error);
  if (!visitOn.ok) go(back, "error", visitOn.error);
  if (!symptom.ok) go(back, "error", symptom.error);
  if (!status.ok) go(back, "error", status.error);
  const holderId = await holderOrNull(text(formData.get("holderId")), back);

  const visit = await prisma.visit.create({
    data: {
      label: label.value,
      visitOn: visitOn.value,
      symptomWord: symptom.value,
      status: status.value,
      note,
      holderId,
      enteredById: user.id,
    },
  });
  await writeAudit({
    userId: user.id,
    action: "visit.create",
    entityType: "Visit",
    entityId: visit.id,
    meta: { label: visit.label, status: visit.status },
  });
  const run = await runVisitNear(user.id);
  refresh();
  const detail = run.jobs.at(-1)?.detail || "VISIT_NEAR is queued.";
  go(`/desk/visits/${visit.id}`, "notice", `Saved ${visit.label}. ${detail} ${DISCLAIMER}`);
}

export async function updateVisit(formData: FormData) {
  const user = await requireWriter();
  const id = text(formData.get("id"));
  const back = safeReturn(text(formData.get("returnTo")), `/desk/visits/${id}/edit`);
  const existing = await prisma.visit.findUnique({ where: { id } });
  if (!existing) go("/desk/visits", "error", "That visit is no longer on the book.");
  const label = requireText(text(formData.get("label")), "Card label", 2, 120);
  const visitOn = parseDay(text(formData.get("visitOn")));
  const symptom = parseSymptomWord(text(formData.get("symptomWord")));
  const status = parseStatus(text(formData.get("status")));
  const note = text(formData.get("note")).slice(0, 2000);
  if (!label.ok) go(back, "error", label.error);
  if (!visitOn.ok) go(back, "error", visitOn.error);
  if (!symptom.ok) go(back, "error", symptom.error);
  if (!status.ok) go(back, "error", status.error);
  const holderId = await holderOrNull(text(formData.get("holderId")), back);

  await prisma.visit.update({
    where: { id },
    data: {
      label: label.value,
      visitOn: visitOn.value,
      symptomWord: symptom.value,
      status: status.value,
      note,
      holderId,
    },
  });
  await writeAudit({
    userId: user.id,
    action: "visit.update",
    entityType: "Visit",
    entityId: id,
    meta: { label: label.value, status: status.value },
  });
  const run = await runVisitNear(user.id);
  refresh();
  const dest = back.startsWith("/admin") ? `/admin/visits/${id}` : `/desk/visits/${id}`;
  const detail = run.jobs.at(-1)?.detail || "";
  go(dest, "notice", `Updated ${label.value}. ${detail} ${DISCLAIMER}`);
}

export async function setVisitStatus(formData: FormData) {
  const user = await requireWriter();
  const id = text(formData.get("id"));
  const back = safeReturn(text(formData.get("returnTo")), `/desk/visits/${id}`);
  const status = parseStatus(text(formData.get("status")));
  if (!status.ok) go(back, "error", status.error);
  const existing = await prisma.visit.findUnique({ where: { id } });
  if (!existing) go("/desk/visits", "error", "That visit is no longer on the book.");
  await prisma.visit.update({ where: { id }, data: { status: status.value } });
  await writeAudit({
    userId: user.id,
    action: "visit.status",
    entityType: "Visit",
    entityId: id,
    meta: { status: status.value },
  });
  await runVisitNear(user.id);
  refresh();
  const note = status.value === "kept" ? "Marked kept. Open sentences for this date will close." : "Marked scheduled.";
  go(back, "notice", `${note} ${DISCLAIMER}`);
}

export async function deleteVisit(formData: FormData) {
  const user = await requireUser();
  const id = text(formData.get("id"));
  const back = safeReturn(text(formData.get("returnTo")), "/desk/visits");
  if (!hasPerm(user, "visits.delete")) go(back, "error", "You cannot remove a visit.");
  if (formData.get("confirm") !== "on") go(back, "error", "Tick the confirm box before removing a visit.");
  const existing = await prisma.visit.findUnique({ where: { id } });
  if (!existing) go("/desk/visits", "error", "That visit is already gone.");
  await prisma.visit.delete({ where: { id } });
  await writeAudit({
    userId: user.id,
    action: "visit.delete",
    entityType: "Visit",
    entityId: id,
    meta: { label: existing.label },
  });
  refresh();
  const dest = back.startsWith("/admin") ? "/admin/visits" : "/desk/visits";
  go(dest, "notice", `Removed ${existing.label} from the date book.`);
}

export async function setFilingState(formData: FormData) {
  const user = await requireUser();
  const id = text(formData.get("id"));
  const state = text(formData.get("state"));
  const back = safeReturn(text(formData.get("returnTo")), "/desk/filings");
  if (!hasPerm(user, "filings.write")) go(back, "error", "You cannot change a filed sentence.");
  if (state !== "acknowledged" && state !== "closed" && state !== "open") {
    go(back, "error", "Filing state must be open, acknowledged, or closed.");
  }
  const filing = await prisma.filing.findUnique({ where: { id } });
  if (!filing) go("/desk/filings", "error", "That sentence is no longer on the list.");
  await prisma.filing.update({ where: { id }, data: { state } });
  await writeAudit({
    userId: user.id,
    action: "filing.state",
    entityType: "Filing",
    entityId: id,
    meta: { state },
  });
  refresh();
  go(back, "notice", `Sentence marked ${state}.`);
}

export async function enqueueVisitNear() {
  const user = await requireUser();
  if (!hasPerm(user, "jobs.run")) go("/desk", "error", "Your role cannot run VISIT_NEAR.");
  await enqueueJob(JOB_VISIT_NEAR, { requestedBy: user.id }, user.id);
  go("/admin/jobs", "notice", "VISIT_NEAR is on the queue.");
}

export async function runQueuedJobs() {
  const user = await requireUser();
  if (!hasPerm(user, "jobs.run")) go("/desk", "error", "Your role cannot run jobs.");
  const result = await processPendingJobs();
  await writeAudit({
    userId: user.id,
    action: "job.process",
    entityType: "Job",
    meta: { processed: result.processed },
  });
  refresh();
  const detail = result.jobs.map((job) => job.detail).filter(Boolean).join(" ") || "No pending jobs were waiting.";
  go("/admin/jobs", "notice", detail);
}

export async function markNotificationRead(formData: FormData) {
  const user = await requireUser();
  const id = text(formData.get("id"));
  const back = safeReturn(text(formData.get("returnTo")), hasPerm(user, "desk.access") ? "/desk/notifications" : "/me/notifications");
  if (id === "all") {
    await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  } else {
    await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { read: true } });
  }
  go(back, "notice", id === "all" ? "All of your notices are marked read." : "Marked read.");
}
