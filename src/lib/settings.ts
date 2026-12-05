import { prisma } from "./prisma";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function visitEnabled() {
  return (await getSetting("visitEnabled", "true")) === "true";
}

export async function clinicProfile() {
  const [name, phone, address, hours] = await Promise.all([
    getSetting("clinicName", "After Clinic"),
    getSetting("clinicPhone", "(555) 018-1400"),
    getSetting("clinicAddress", "14 Plum Court, Suite 2"),
    getSetting("clinicHours", "Monday to Friday, 8:30 to 16:00"),
  ]);
  return { name, phone, address, hours };
}
