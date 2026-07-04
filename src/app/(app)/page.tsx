import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUpcomingSundays, toDateKey, formatSundayLabel } from "@/lib/sundays";

const UPCOMING_COUNT = 8;

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "ADMIN") redirect("/admin");

  const sundays = getUpcomingSundays(UPCOMING_COUNT);
  const services = await prisma.service.findMany({
    where: { date: { in: sundays } },
    include: { assignments: { where: { userId: user.id } } },
  });
  const serviceByKey = new Map(services.map((s) => [toDateKey(s.date), s]));

  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">My Schedule</h1>
      <ul className="mt-4 flex flex-col gap-3">
        {sundays.map((date) => {
          const key = toDateKey(date);
          const service = serviceByKey.get(key);
          const myRoles = service?.assignments.map((a) => a.role) ?? [];

          return (
            <li key={key}>
              <Link
                href={`/sundays/${key}`}
                className="block rounded-xl border border-slate-200 bg-white p-4 active:bg-slate-50"
              >
                <p className="font-semibold text-slate-900">{formatSundayLabel(date)}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {myRoles.length > 0 ? `You: ${myRoles.join(", ")}` : "Not scheduled"}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
