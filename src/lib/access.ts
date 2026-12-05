import type { Prisma } from "@prisma/client";

export const userInclude = {
  role: {
    include: {
      permissions: { include: { permission: true } },
    },
  },
} satisfies Prisma.UserInclude;

export type SessionUser = Prisma.UserGetPayload<{ include: typeof userInclude }>;

export function hasPerm(user: SessionUser, key: string) {
  return user.role.permissions.some((row) => row.permission.key === key);
}

export function permKeys(user: SessionUser) {
  return user.role.permissions.map((row) => row.permission.key);
}

export function homeFor(user: SessionUser) {
  if (hasPerm(user, "desk.access")) return "/desk";
  if (hasPerm(user, "member.access")) return "/me";
  return "/";
}
