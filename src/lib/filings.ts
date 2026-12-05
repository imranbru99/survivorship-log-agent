import type { PrismaClient } from "@prisma/client";
import { CONTACT_LINE, NEAR_LINE } from "./constants";
import { formatDay } from "./format";
import { classify, noteHasUrgentWord, sameDay, shouldFile } from "./window";

export type SyncResult = {
  enabled: boolean;
  opened: number;
  closed: number;
  already: number;
  later: number;
  near: number;
  message: string;
};

type VisitRow = {
  id: string;
  label: string;
  visitOn: Date;
  note: string;
  status: string;
  holderId: string | null;
};

async function notifyVisit(db: PrismaClient, visit: VisitRow, lines: string[]) {
  const desk = await db.user.findMany({
    where: {
      active: true,
      role: { permissions: { some: { permission: { key: "desk.access" } } } },
    },
    select: { id: true },
  });
  const rows = desk.map((person) => ({
    userId: person.id,
    href: `/desk/visits/${visit.id}`,
  }));
  const seen = new Set(rows.map((row) => row.userId));
  if (visit.holderId && !seen.has(visit.holderId)) {
    rows.push({ userId: visit.holderId, href: `/me/visits/${visit.id}` });
  }
  if (!rows.length) return;
  const when = formatDay(visit.visitOn);
  await db.notification.createMany({
    data: rows.map((row) => ({
      userId: row.userId,
      title: `Visit is near: ${visit.label}`,
      body: `${visit.label} is dated ${when}. ${lines.join(" ")}`,
      href: row.href,
    })),
  });
}

export async function syncVisitNear(db: PrismaClient, actorId?: string | null, clock = new Date()): Promise<SyncResult> {
  const setting = await db.setting.findUnique({ where: { key: "visitEnabled" } });
  const enabled = (setting?.value ?? "true") === "true";
  const visits = await db.visit.findMany();
  const later = visits.filter((row) => row.status === "scheduled" && classify(row.visitOn, clock).kind === "later").length;
  const near = visits.filter((row) => row.status === "scheduled" && classify(row.visitOn, clock).inWindow).length;

  if (!enabled) {
    const message =
      "visitEnabled is off. VISIT_NEAR did not file sentences. Dates inside 14 days still show on the desk.";
    await db.auditLog.create({
      data: {
        userId: actorId || null,
        action: "job.visit_near",
        entityType: "Job",
        meta: JSON.stringify({ enabled: false, near, later }),
      },
    });
    return { enabled, opened: 0, closed: 0, already: 0, later, near, message };
  }

  let closed = 0;
  const hanging = await db.filing.findMany({
    where: { state: { in: ["open", "acknowledged"] } },
    include: { visit: true },
  });
  for (const filing of hanging) {
    const visit = filing.visit;
    const stillNear = shouldFile(visit.status, visit.visitOn, clock) && sameDay(filing.visitOn, visit.visitOn);
    const lineOk =
      filing.kind === "near"
        ? filing.line === NEAR_LINE
        : filing.kind === "contact" && filing.line === CONTACT_LINE && noteHasUrgentWord(visit.note);
    if (!stillNear || !lineOk) {
      await db.filing.update({ where: { id: filing.id }, data: { state: "closed" } });
      closed += 1;
    }
  }

  let opened = 0;
  let already = 0;
  for (const visit of visits) {
    if (!shouldFile(visit.status, visit.visitOn, clock)) continue;
    const wanted: { kind: string; line: string }[] = [{ kind: "near", line: NEAR_LINE }];
    if (noteHasUrgentWord(visit.note)) wanted.push({ kind: "contact", line: CONTACT_LINE });
    const fresh: string[] = [];
    for (const item of wanted) {
      const existing = await db.filing.findFirst({
        where: { visitId: visit.id, kind: item.kind, state: { in: ["open", "acknowledged"] } },
      });
      if (existing && existing.line === item.line && sameDay(existing.visitOn, visit.visitOn)) {
        already += 1;
        continue;
      }
      if (existing) {
        await db.filing.update({ where: { id: existing.id }, data: { state: "closed" } });
        closed += 1;
      }
      await db.filing.create({
        data: {
          visitId: visit.id,
          visitOn: visit.visitOn,
          state: "open",
          kind: item.kind,
          line: item.line,
        },
      });
      opened += 1;
      fresh.push(item.line);
    }
    if (fresh.length) await notifyVisit(db, visit, fresh);
  }

  const message = `VISIT_NEAR finished. Filed ${opened} sentence${opened === 1 ? "" : "s"}. ${already} already on the book. Closed ${closed}. ${later} scheduled visit${later === 1 ? "" : "s"} ${later === 1 ? "is" : "are"} later than 14 days.`;
  await db.auditLog.create({
    data: {
      userId: actorId || null,
      action: "job.visit_near",
      entityType: "Job",
      meta: JSON.stringify({ enabled: true, opened, already, closed, later, near }),
    },
  });
  return { enabled, opened, closed, already, later, near, message };
}
