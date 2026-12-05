"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasPerm, homeFor } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { DISCLAIMER } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { go } from "@/lib/redirects";
import { clearSession, getCurrentUser, setSession } from "@/lib/session";
import { parseEmail, parsePassword, requireText, safeNext, text } from "@/lib/validators";

export async function login(formData: FormData) {
  const next = safeNext(text(formData.get("next")));
  const emailResult = parseEmail(text(formData.get("email")));
  const password = text(formData.get("password"));
  const back = `/login?next=${encodeURIComponent(next)}`;
  if (!emailResult.ok) go(back, "error", emailResult.error);
  if (!password) go(back, "error", "Enter your password.");

  const user = await prisma.user.findUnique({
    where: { email: emailResult.value },
    include: { role: { include: { permissions: { include: { permission: true } } } } },
  });
  const matches = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !matches || !user.active) {
    await writeAudit({
      action: "auth.login_failed",
      entityType: "User",
      meta: { email: emailResult.value },
    });
    go(back, "error", "Invalid email or password.");
  }

  await setSession(user);
  await writeAudit({ userId: user.id, action: "auth.login", entityType: "User", entityId: user.id });
  let dest = next || homeFor(user);
  if (dest.startsWith("/admin") && !hasPerm(user, "admin.access")) dest = homeFor(user);
  if ((dest.startsWith("/desk") || dest.startsWith("/api")) && !hasPerm(user, "desk.access")) dest = homeFor(user);
  if (dest.startsWith("/me") && !hasPerm(user, "member.access")) dest = homeFor(user);
  redirect(dest);
}

export async function register(formData: FormData) {
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = parseEmail(text(formData.get("email")));
  const password = parsePassword(text(formData.get("password")));
  const confirm = text(formData.get("confirm"));
  if (!name.ok) go("/register", "error", name.error);
  if (!email.ok) go("/register", "error", email.error);
  if (!password.ok) go("/register", "error", password.error);
  if (password.value !== confirm) go("/register", "error", "Passwords do not match.");

  const role = await prisma.role.findUnique({ where: { key: "USER" } });
  if (!role) go("/register", "error", "Registration is unavailable until roles are seeded.");
  const existing = await prisma.user.findUnique({ where: { email: email.value } });
  if (existing) go("/register", "error", "An account with that email already exists.");

  const user = await prisma.user.create({
    data: {
      name: name.value,
      email: email.value,
      passwordHash: await bcrypt.hash(password.value, 10),
      roleId: role.id,
      title: "Visit holder",
    },
    include: { role: true },
  });
  await setSession(user);
  await writeAudit({ userId: user.id, action: "auth.register", entityType: "User", entityId: user.id });
  redirect("/me?notice=" + encodeURIComponent("Welcome. The desk can link a follow-up date to this login. " + DISCLAIMER));
}

export async function logout() {
  const user = await getCurrentUser();
  if (user) {
    await writeAudit({ userId: user.id, action: "auth.logout", entityType: "User", entityId: user.id });
  }
  await clearSession();
  redirect("/");
}

export async function updateProfile(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const back = hasPerm(user, "member.access") ? "/me/profile" : "/desk/profile";
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const phone = text(formData.get("phone")).slice(0, 40);
  const theme = text(formData.get("theme"));
  const password = text(formData.get("password"));
  if (!name.ok) go(back, "error", name.error);
  if (theme && theme !== "light" && theme !== "dark" && theme !== "system") {
    go(back, "error", "Theme must be light, dark, or system.");
  }
  const data: { name: string; phone: string; theme?: string; passwordHash?: string } = {
    name: name.value,
    phone,
  };
  if (theme) data.theme = theme;
  if (password) {
    const parsed = parsePassword(password);
    if (!parsed.ok) go(back, "error", parsed.error);
    data.passwordHash = await bcrypt.hash(parsed.value, 10);
  }
  await prisma.user.update({ where: { id: user.id }, data });
  await setSession({ ...user, name: name.value });
  await writeAudit({ userId: user.id, action: "profile.update", entityType: "User", entityId: user.id });
  revalidatePath(back);
  go(back, "notice", "Profile saved.");
}
