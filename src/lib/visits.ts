import type { Prisma } from "@prisma/client";

export const visitInclude = {
  holder: { select: { id: true, name: true, email: true } },
  enteredBy: { select: { id: true, name: true, email: true } },
  filings: { orderBy: { createdAt: "desc" as const } },
} satisfies Prisma.VisitInclude;

export type VisitCard = Prisma.VisitGetPayload<{ include: typeof visitInclude }>;
