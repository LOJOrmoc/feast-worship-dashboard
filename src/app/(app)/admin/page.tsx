import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUpcomingSundays, toDateKey, formatSundayLabel } from "@/lib/sundays";

const UPCOMING_COUNT = 8;

export default async function AdminDashboardPage() {
  await requireAdmin();

  const sundays = getUpcomingSundays(UPCOMING_COUNT);
  const services = await prisma.service.findMany({
    where: { date: { in: sundays } },
    include: { _count: { select: { assignments: true, songs: true } } },
  });
  const serviceByKey = new Map(services.map((s) => [toDateKey(s.date), s]));

  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">Sundays</h1>
      <ul className="mt-4 flex flex-col gap-3">
        {sundays.map((date) => {
          const key = toDateKey(date);
          const service = serviceByKey.get(key);
          return (
            <li key={key}>
              <Link
                href={`/admin/sundays/${key}`}
                className="block rounded-xl border border-slate-200 bg-white p-4 active:bg-slate-50"
              >
                <p className="font-semibold text-slate-900">{formatSundayLabel(date)}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {service?._count.assignments ?? 0} assigned · {service?._count.songs ?? 0} songs
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
