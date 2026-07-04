import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "ADMIN") redirect("/admin");

  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">My Schedule</h1>
      <p className="mt-2 text-sm text-slate-500">Your upcoming assignments will show up here.</p>
    </div>
  );
}
