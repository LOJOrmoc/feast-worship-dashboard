"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function refresh() {
  revalidatePath("/admin/ministers");
}

export async function createUser(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "MINISTER") === "ADMIN" ? "ADMIN" : "MINISTER";

  if (!name || !email || !password) return;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return;

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: { name, email, passwordHash, role },
  });

  await refresh();
}

export async function updateUser(userId: string, formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "MINISTER") === "ADMIN" ? "ADMIN" : "MINISTER";

  if (!name || !email) return;

  await prisma.user.update({
    where: { id: userId },
    data: { name, email, role },
  });

  await refresh();
}

export async function setPassword(userId: string, formData: FormData) {
  await requireAdmin();

  const password = String(formData.get("password") ?? "");
  if (!password) return;

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  await refresh();
}

export async function toggleActive(userId: string, isActive: boolean) {
  await requireAdmin();

  await prisma.user.update({
    where: { id: userId },
    data: { isActive },
  });

  await refresh();
}
