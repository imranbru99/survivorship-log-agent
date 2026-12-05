"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { hasPerm } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { go } from "@/lib/redirects";
import { requireAdmin, requirePermission, requireUser } from "@/lib/session";
import { parseEmail, parsePassword, requireText, text } from "@/lib/validators";

function refreshAdmin() {
  revalidatePath("/admin");
  revalidatePath("/desk");
}

export async function createUser(formData: FormData) {
  const actor = await requirePermission("users.write");
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = parseEmail(text(formData.get("email")));
  const password = parsePassword(text(formData.get("password")));
  const roleId = text(formData.get("roleId"));
  const title = text(formData.get("title")).slice(0, 80);
  const phone = text(formData.get("phone")).slice(0, 40);
  if (!name.ok) go("/admin/users/new", "error", name.error);
  if (!email.ok) go("/admin/users/new", "error", email.error);
  if (!password.ok) go("/admin/users/new", "error", password.error);
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) go("/admin/users/new", "error", "Choose a role.");
  if (actor.role.key !== "ADMIN" && role.key === "ADMIN") {
    go("/admin/users/new", "error", "Staff cannot assign the administrator role.");
  }
  const existing = await prisma.user.findUnique({ where: { email: email.value } });
  if (existing) go("/admin/users/new", "error", "An account with that email already exists.");
  const user = await prisma.user.create({
    data: {
      name: name.value,
      email: email.value,
      passwordHash: await bcrypt.hash(password.value, 10),
      roleId: role.id,
      title,
      phone,
    },
  });
  await writeAudit({
    userId: actor.id,
    action: "user.create",
    entityType: "User",
    entityId: user.id,
    meta: { email: user.email, role: role.key },
  });
  refreshAdmin();
  go(`/admin/users/${user.id}`, "notice", "Login created.");
}

export async function updateUser(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = text(formData.get("id"));
  const back = `/admin/users/${id}`;
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) go("/admin/users", "error", "That login is gone.");
  if (actor.role.key !== "ADMIN" && target.role.key === "ADMIN") {
    go(back, "error", "Staff cannot change an administrator.");
  }
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = parseEmail(text(formData.get("email")));
  const roleId = text(formData.get("roleId"));
  const title = text(formData.get("title")).slice(0, 80);
  const phone = text(formData.get("phone")).slice(0, 40);
  const password = text(formData.get("password"));
  const active = formData.get("active") === "on";
  if (!name.ok) go(back, "error", name.error);
  if (!email.ok) go(back, "error", email.error);
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) go(back, "error", "Choose a role.");
  if (actor.role.key !== "ADMIN" && role.key === "ADMIN") {
    go(back, "error", "Staff cannot assign the administrator role.");
  }
  if (actor.role.key !== "ADMIN" && role.id !== target.roleId) {
    go(back, "error", "Staff cannot edit roles.");
  }
  if (target.id === actor.id && !active) go(back, "error", "You cannot deactivate your own login.");
  if (target.role.key === "ADMIN" && (!active || role.key !== "ADMIN")) {
    const others = await prisma.user.count({
      where: { active: true, role: { key: "ADMIN" }, NOT: { id: target.id } },
    });
    if (others === 0) go(back, "error", "Keep at least one active administrator.");
  }
  const clash = await prisma.user.findFirst({ where: { email: email.value, NOT: { id } } });
  if (clash) go(back, "error", "Another login already uses that email.");
  const data: {
    name: string;
    email: string;
    roleId: string;
    title: string;
    phone: string;
    active: boolean;
    passwordHash?: string;
  } = { name: name.value, email: email.value, roleId: role.id, title, phone, active };
  if (password) {
    const parsed = parsePassword(password);
    if (!parsed.ok) go(back, "error", parsed.error);
    data.passwordHash = await bcrypt.hash(parsed.value, 10);
  }
  await prisma.user.update({ where: { id }, data });
  await writeAudit({
    userId: actor.id,
    action: "user.update",
    entityType: "User",
    entityId: id,
    meta: { email: email.value, role: role.key, active },
  });
  refreshAdmin();
  go(back, "notice", "Login saved.");
}

export async function deleteUser(formData: FormData) {
  const actor = await requireUser();
  const id = text(formData.get("id"));
  const back = `/admin/users/${id}`;
  if (actor.role.key !== "ADMIN" || !hasPerm(actor, "users.delete")) {
    go(back, "error", "Staff cannot delete users.");
  }
  if (formData.get("confirm") !== "on") go(back, "error", "Tick the confirm box before deleting a login.");
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) go("/admin/users", "error", "That login is already gone.");
  if (target.id === actor.id) go(back, "error", "You cannot delete the login you are using.");
  if (target.role.key === "ADMIN") {
    const others = await prisma.user.count({
      where: { active: true, role: { key: "ADMIN" }, NOT: { id: target.id } },
    });
    if (others === 0) go(back, "error", "Keep at least one active administrator.");
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit({
    userId: actor.id,
    action: "user.delete",
    entityType: "User",
    entityId: id,
    meta: { email: target.email },
  });
  refreshAdmin();
  go("/admin/users", "notice", `Deleted ${target.email}.`);
}

export async function updateRole(formData: FormData) {
  const actor = await requireAdmin();
  const id = text(formData.get("id"));
  const back = `/admin/roles/${id}`;
  if (actor.role.key !== "ADMIN" || !hasPerm(actor, "roles.write")) {
    go(back, "error", "Staff cannot edit roles.");
  }
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) go("/admin/roles", "error", "That role is gone.");
  const name = requireText(text(formData.get("name")), "Role name", 2, 60);
  const description = requireText(text(formData.get("description")), "Description", 8, 280);
  if (!name.ok) go(back, "error", name.error);
  if (!description.ok) go(back, "error", description.error);
  const ids = formData.getAll("permissionId").map((value) => String(value));
  const known = await prisma.permission.findMany({ where: { id: { in: ids } } });
  if (known.length !== ids.length) go(back, "error", "One of those permissions is not on the list.");
  if (role.key === "ADMIN") {
    const keys = new Set(known.map((permission) => permission.key));
    if (!keys.has("admin.access") || !keys.has("roles.write") || !keys.has("users.delete")) {
      go(back, "error", "Keep the administrator role able to open the office, edit roles, and delete users.");
    }
  }
  if (role.key === "STAFF") {
    const keys = new Set(known.map((permission) => permission.key));
    if (keys.has("roles.write") || keys.has("users.delete")) {
      go(back, "error", "Staff cannot edit roles or delete users.");
    }
  }
  await prisma.$transaction(async (tx) => {
    await tx.role.update({ where: { id }, data: { name: name.value, description: description.value } });
    await tx.rolePermission.deleteMany({ where: { roleId: id } });
    if (known.length) {
      await tx.rolePermission.createMany({
        data: known.map((permission) => ({ roleId: id, permissionId: permission.id })),
      });
    }
  });
  await writeAudit({
    userId: actor.id,
    action: "role.update",
    entityType: "Role",
    entityId: id,
    meta: { key: role.key, permissions: known.map((permission) => permission.key) },
  });
  refreshAdmin();
  go(back, "notice", "Role saved.");
}

export async function updateSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const clinicName = requireText(text(formData.get("clinicName")), "Clinic name", 2, 80);
  const clinicPhone = text(formData.get("clinicPhone")).slice(0, 40);
  const clinicAddress = text(formData.get("clinicAddress")).slice(0, 160);
  const clinicHours = text(formData.get("clinicHours")).slice(0, 160);
  if (!clinicName.ok) go("/admin/settings", "error", clinicName.error);
  const visitFlag = formData.get("visitEnabled") === "on" ? "true" : "false";
  const pairs: [string, string][] = [
    ["clinicName", clinicName.value],
    ["clinicPhone", clinicPhone],
    ["clinicAddress", clinicAddress],
    ["clinicHours", clinicHours],
    ["visitEnabled", visitFlag],
  ];
  for (const [key, value] of pairs) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit({
    userId: actor.id,
    action: "settings.update",
    entityType: "Setting",
    meta: { visitEnabled: visitFlag },
  });
  revalidatePath("/", "layout");
  go("/admin/settings", "notice", `Settings saved. visitEnabled is ${visitFlag === "true" ? "on" : "off"}.`);
}
