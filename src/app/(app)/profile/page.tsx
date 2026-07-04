import { requireUser } from "@/lib/auth";
import { ChangePasswordForm } from "./ChangePasswordForm";

export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">Profile</h1>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
        <p className="font-medium text-slate-900">{user.name}</p>
        <p className="text-sm text-slate-500">{user.email}</p>
        <p className="text-sm text-slate-500">{user.role === "ADMIN" ? "Admin" : "Music Minister"}</p>
      </div>

      <h2 className="mt-6 font-semibold text-slate-900">Change Password</h2>
      <ChangePasswordForm />
    </div>
  );
}
