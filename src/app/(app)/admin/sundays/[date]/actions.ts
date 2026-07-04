"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrCreateService } from "@/lib/services";

async function refresh(dateKey: string) {
  revalidatePath(`/admin/sundays/${dateKey}`);
}

export async function updateServiceNotes(dateKey: string, formData: FormData) {
  await requireAdmin();
  const service = await getOrCreateService(dateKey);
  const notes = String(formData.get("notes") ?? "").trim();

  await prisma.service.update({
    where: { id: service.id },
    data: { notes: notes || null },
  });

  await refresh(dateKey);
}

export async function addAssignment(dateKey: string, formData: FormData) {
  await requireAdmin();
  const service = await getOrCreateService(dateKey);
  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "").trim();

  if (!userId || !role) return;

  await prisma.assignment.upsert({
    where: { serviceId_userId_role: { serviceId: service.id, userId, role } },
    update: {},
    create: { serviceId: service.id, userId, role },
  });

  await refresh(dateKey);
}

export async function removeAssignment(dateKey: string, assignmentId: string) {
  await requireAdmin();
  await prisma.assignment.delete({ where: { id: assignmentId } });
  await refresh(dateKey);
}

export async function addSong(dateKey: string, formData: FormData) {
  await requireAdmin();
  const service = await getOrCreateService(dateKey);
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const key = String(formData.get("key") ?? "").trim();
  const referenceUrl = String(formData.get("referenceUrl") ?? "").trim();
  const harmonyNotes = String(formData.get("harmonyNotes") ?? "").trim();

  const lastSong = await prisma.song.findFirst({
    where: { serviceId: service.id },
    orderBy: { order: "desc" },
  });

  await prisma.song.create({
    data: {
      serviceId: service.id,
      title,
      key: key || null,
      referenceUrl: referenceUrl || null,
      harmonyNotes: harmonyNotes || null,
      order: (lastSong?.order ?? -1) + 1,
    },
  });

  await refresh(dateKey);
}

export async function updateSong(dateKey: string, songId: string, formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const key = String(formData.get("key") ?? "").trim();
  const referenceUrl = String(formData.get("referenceUrl") ?? "").trim();
  const harmonyNotes = String(formData.get("harmonyNotes") ?? "").trim();

  await prisma.song.update({
    where: { id: songId },
    data: {
      title,
      key: key || null,
      referenceUrl: referenceUrl || null,
      harmonyNotes: harmonyNotes || null,
    },
  });

  await refresh(dateKey);
}

export async function deleteSong(dateKey: string, songId: string) {
  await requireAdmin();
  await prisma.song.delete({ where: { id: songId } });
  await refresh(dateKey);
}

export async function moveSong(dateKey: string, songId: string, direction: "up" | "down") {
  await requireAdmin();

  const song = await prisma.song.findUniqueOrThrow({ where: { id: songId } });
  const neighbor = await prisma.song.findFirst({
    where: {
      serviceId: song.serviceId,
      order: direction === "up" ? { lt: song.order } : { gt: song.order },
    },
    orderBy: { order: direction === "up" ? "desc" : "asc" },
  });

  if (!neighbor) return;

  await prisma.$transaction([
    prisma.song.update({ where: { id: song.id }, data: { order: neighbor.order } }),
    prisma.song.update({ where: { id: neighbor.id }, data: { order: song.order } }),
  ]);

  await refresh(dateKey);
}
