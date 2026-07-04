import { requireAdmin } from "@/lib/auth";

export default async function AdminDashboardPage() {
  await requireAdmin();

  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">Sundays</h1>
      <p className="mt-2 text-sm text-slate-500">Upcoming Sundays will show up here.</p>
    </div>
  );
}
