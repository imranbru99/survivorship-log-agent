import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasPerm, homeFor, userInclude, type SessionUser } from "./access";
import { COOKIE, readSession, signSession } from "./jwt";
import { prisma } from "./prisma";

export async function getCurrentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const session = await readSession(token);
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    include: userInclude,
  });
  if (!user || !user.active) return null;
  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireDesk() {
  const user = await requireUser();
  if (!hasPerm(user, "desk.access")) redirect("/me");
  return user;
}

export async function requireMember() {
  const user = await requireUser();
  if (!hasPerm(user, "member.access")) redirect("/desk");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (!hasPerm(user, "admin.access")) {
    redirect(`${homeFor(user)}?error=${encodeURIComponent("The office is for staff and administrators.")}`);
  }
  return user;
}

export async function requirePermission(key: string) {
  const user = await requireAdmin();
  if (!hasPerm(user, key)) {
    redirect("/admin?error=" + encodeURIComponent("Your role cannot do that."));
  }
  return user;
}

export async function setSession(user: { id: string; email: string; name: string; role: { key: string } }) {
  const token = await signSession({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role.key,
  });
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}
