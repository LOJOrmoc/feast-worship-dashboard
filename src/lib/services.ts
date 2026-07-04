import { prisma } from "@/lib/prisma";
import { dateKeyToDate } from "@/lib/sundays";

export async function getOrCreateService(dateKey: string) {
  const date = dateKeyToDate(dateKey);
  return prisma.service.upsert({
    where: { date },
    update: {},
    create: { date },
  });
}
