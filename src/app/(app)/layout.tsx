import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppNav } from "@/components/AppNav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <AppNav name={user.name} role={user.role} />
      <main className="flex-1 px-4 py-4 pb-20">{children}</main>
    </div>
  );
}
