import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { CONTACT_LINE, NEAR_LINE, PERMISSIONS, STAFF_DENIED } from "../src/lib/constants";
import { syncVisitNear } from "../src/lib/filings";
import { loadEnv } from "../src/lib/load-env";
import { addDays, daySpan, noteHasUrgentWord, visitNear } from "../src/lib/window";

loadEnv();

const prisma = new PrismaClient();

async function main() {
  await prisma.filing.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.visit.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.job.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();

  const permissions = await Promise.all(PERMISSIONS.map((permission) => prisma.permission.create({ data: permission })));

  async function makeRole(key: string, name: string, description: string, allow: (permKey: string) => boolean) {
    const role = await prisma.role.create({ data: { key, name, description } });
    const links = permissions.filter((permission) => allow(permission.key));
    if (links.length) {
      await prisma.rolePermission.createMany({
        data: links.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
      });
    }
    return role;
  }

  const adminRole = await makeRole(
    "ADMIN",
    "Administrator",
    "Full office: the date book, roles, user deletion, visitEnabled, and VISIT_NEAR.",
    () => true,
  );
  const staffRole = await makeRole(
    "STAFF",
    "Visit clerk",
    "Runs the desk and the office, without editing roles or deleting logins.",
    (key) => !STAFF_DENIED.has(key) && key !== "member.access",
  );
  const userRole = await makeRole(
    "USER",
    "Visit holder",
    "Sees follow-up dates linked to this login. Cannot change them.",
    (key) => key === "member.access",
  );

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@afterclinic.test",
      name: "Leila Osman",
      passwordHash: adminHash,
      roleId: adminRole.id,
      title: "Practice steward",
      phone: "(555) 018-1401",
      theme: "light",
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@afterclinic.test",
      name: "Marcus Hale",
      passwordHash: staffHash,
      roleId: staffRole.id,
      title: "Visit clerk",
      phone: "(555) 018-1402",
      theme: "system",
    },
  });
  const holder = await prisma.user.create({
    data: {
      email: "user@afterclinic.test",
      name: "Nora Ellison",
      passwordHash: userHash,
      roleId: userRole.id,
      title: "Visit holder",
      phone: "(555) 018-1414",
      theme: "light",
    },
  });

  const settings: [string, string][] = [
    ["visitEnabled", "true"],
    ["clinicName", "After Clinic"],
    ["clinicPhone", "(555) 018-1400"],
    ["clinicAddress", "14 Plum Court, Suite 2"],
    ["clinicHours", "Monday to Friday, 8:30 to 16:00"],
  ];
  await prisma.setting.createMany({ data: settings.map(([key, value]) => ({ key, value })) });

  const clock = new Date();
  const nearOn = addDays(clock, 10);
  const farOn = addDays(clock, 40);
  if (daySpan(clock, nearOn) !== 10) throw new Error("Seed near visit must be 10 days ahead of the seed clock.");
  if (daySpan(clock, farOn) !== 40) throw new Error("Seed far visit must be 40 days ahead of the seed clock.");
  if (!visitNear(nearOn, clock)) throw new Error("Seed near visit is not inside 14 days.");
  if (visitNear(farOn, clock)) throw new Error("Seed far visit should sit outside 14 days.");

  const nearNote = "Copied from the card the clinic already wrote. The person asked the desk to keep the word fever on this page.";
  const farNote = "The card lists a later follow-up. The desk stored fatigue as the symptom word and nothing urgent was written.";
  if (!noteHasUrgentWord(nearNote)) throw new Error("Near note must contain fever.");
  if (noteHasUrgentWord(farNote)) throw new Error("Far note must not contain fever or bleeding.");

  const nearVisit = await prisma.visit.create({
    data: {
      label: "Ten-day follow-up",
      visitOn: nearOn,
      symptomWord: "fever",
      status: "scheduled",
      note: nearNote,
      holderId: holder.id,
      enteredById: staff.id,
    },
  });
  const farVisit = await prisma.visit.create({
    data: {
      label: "Forty-day follow-up",
      visitOn: farOn,
      symptomWord: "fatigue",
      status: "scheduled",
      note: farNote,
      holderId: holder.id,
      enteredById: staff.id,
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        userId: staff.id,
        action: "visit.create",
        entityType: "Visit",
        entityId: nearVisit.id,
        meta: JSON.stringify({ label: nearVisit.label, clock: clock.toISOString() }),
      },
      {
        userId: staff.id,
        action: "visit.create",
        entityType: "Visit",
        entityId: farVisit.id,
        meta: JSON.stringify({ label: farVisit.label, clock: clock.toISOString() }),
      },
    ],
  });

  const result = await syncVisitNear(prisma, admin.id, clock);
  if (result.opened !== 2) throw new Error(`Expected to file 2 sentences, filed ${result.opened}.`);
  if (result.later !== 1) throw new Error(`Expected 1 later visit, saw ${result.later}.`);
  if (result.near !== 1) throw new Error(`Expected 1 near visit, saw ${result.near}.`);

  const nearLines = (await prisma.filing.findMany({ where: { visitId: nearVisit.id, state: "open" } })).map((row) => row.line).sort();
  const expected = [CONTACT_LINE, NEAR_LINE].sort();
  if (nearLines.join("\n") !== expected.join("\n")) {
    throw new Error(`Near visit sentences were ${nearLines.join(" | ")}`);
  }
  const farNear = await prisma.filing.count({ where: { visitId: farVisit.id, line: NEAR_LINE } });
  if (farNear !== 0) throw new Error("The 40-day visit must not have the near sentence.");

  await prisma.job.create({
    data: {
      type: "VISIT_NEAR",
      payload: JSON.stringify({ requestedBy: admin.id, source: "seed", clock: clock.toISOString() }),
      status: "completed",
      attempts: 1,
      result: JSON.stringify(result),
      runAt: clock,
    },
  });
  await prisma.job.create({
    data: {
      type: "VISIT_NEAR",
      payload: JSON.stringify({ requestedBy: admin.id, source: "queue" }),
      status: "pending",
      runAt: clock,
    },
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "fourteen-day-band",
        title: "What the 14-day band actually counts",
        excerpt: "A sentence is filed when today and the follow-up date are 14 calendar days apart or closer.",
        content: [
          "After Clinic does not weigh a symptom. It counts days. Staff or the person type a follow-up date a clinic already wrote, plus a symptom word, and the desk asks one question: is that date within 14 days of today?",
          "Ten days ahead is near. Fourteen days ahead is still near. Fifteen days ahead is later, and the row waits on the later list until the band reaches it. A date 40 days ahead does not get the near sentence.",
          "The flag visitEnabled decides whether the VISIT_NEAR job writes sentences. Turning it off does not erase the date. The plum band on the card is the same either way.",
          "This is a date book, not oncology care. The band is a desk habit. It is not a treatment step, a prognosis, or a diagnosis.",
        ].join("\n\n"),
        published: true,
        publishedAt: clock,
        authorId: admin.id,
      },
      {
        slug: "a-symptom-word-is-a-word",
        title: "A symptom word is a word, not a diagnosis",
        excerpt: "The field stores the word the person asked to keep beside the date. The book does not interpret it.",
        content: [
          "Marcus keeps a short rule at the desk: type the date from the card, then type the symptom word the person wants on the row. Fever. Fatigue. Cough. The field is a word, not a finding.",
          "The note is separate. If that note contains fever or bleeding, and the date is within 14 days, VISIT_NEAR files one extra sentence: Contact your oncology clinic or emergency services. The job does not add steps after that sentence.",
          "There is no upload. The office can store a filename and a caption for a brand file. Nothing in the app reads a scan or a photo.",
          "If the visit has been kept, mark the row kept. That closes an open sentence. If the clinic writes a new date, edit the follow-up field and let VISIT_NEAR look again.",
        ].join("\n\n"),
        published: true,
        publishedAt: clock,
        authorId: admin.id,
      },
      {
        slug: "the-date-book-is-not-care",
        title: "Why the disclaimer sits on every page",
        excerpt: "A row in the date book is a date and a word someone typed. It is not oncology care.",
        content: [
          "Nora can sign in and see the dates linked to her login. She cannot change them. The page shows the card label, the follow-up date, the symptom word, and any sentence the job has filed.",
          "That view is a reminder to bring questions to the visit. It is not a statement that a condition is present, that a result exists, or that a course of care should change. After Clinic does not diagnose.",
          "If the card and the book disagree, the clinic card wins, and the clerk edits the row. The book does not give treatment steps or a prognosis.",
        ].join("\n\n"),
        published: true,
        publishedAt: clock,
        authorId: admin.id,
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        quote: "I type the date the clinic already wrote and the symptom word the person asked to store. The book tells me when today sits inside 14 days.",
        author: "Marcus Hale",
        role: "Visit clerk",
        practice: "Plum Court",
        published: true,
      },
      {
        quote: "We paused sentences by turning visitEnabled off. The dates stayed on the cream cards.",
        author: "Leila Osman",
        role: "Practice steward",
        practice: "Plum Court",
        published: true,
      },
      {
        quote: "My page shows the follow-up date and the sentence the book filed. It does not tell me what the word means.",
        author: "Nora Ellison",
        role: "Visit holder",
        practice: "Plum Court",
        published: true,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Slip",
        slug: "slip",
        priceCents: 0,
        interval: "month",
        description: "One clerk, one date book, and the 14-day band.",
        features: "Follow-up date and symptom word\nVISIT_NEAR sentences\nHolder page",
        sortOrder: 1,
        highlighted: false,
        active: true,
      },
      {
        name: "Court",
        slug: "court",
        priceCents: 3900,
        interval: "month",
        description: "The shared desk for a single practice, including the office and CSV.",
        features: "Everything in Slip\nRoles for staff and holders\nAudit log and CSV export\nvisitEnabled control",
        sortOrder: 2,
        highlighted: true,
        active: true,
      },
      {
        name: "Ledger",
        slug: "ledger",
        priceCents: 12900,
        interval: "month",
        description: "Several desks sharing one office. Still a date book, still no checkout inside the app.",
        features: "Everything in Court\nExtra clerk logins\nJournal and pricing edits\nJob history for VISIT_NEAR",
        sortOrder: 3,
        highlighted: false,
        active: true,
      },
    ],
  });

  await prisma.mediaAsset.create({
    data: {
      filename: "after-clinic-mark.svg",
      mimeType: "image/svg+xml",
      sizeBytes: 420,
      url: "/brand/mark.svg",
      alt: "Deep plum square with the number 14 in cream",
      uploadedById: admin.id,
    },
  });

  await prisma.contactMessage.create({
    data: {
      name: "Helen Cho",
      email: "helen.cho@example.com",
      practice: "Orchard Annex",
      topic: "date-book",
      message: "Can two clerks share the Court plan and still keep staff from editing roles? We only want follow-up dates and symptom words on the book.",
      status: "new",
    },
  });

  console.log(
    JSON.stringify(
      {
        clock: clock.toISOString(),
        near: { days: 10, label: nearVisit.label, lines: expected },
        far: { days: 40, label: farVisit.label, nearSentence: false },
        visitEnabled: true,
      },
      null,
      2,
    ),
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
