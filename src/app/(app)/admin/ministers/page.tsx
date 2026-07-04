import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createUser, updateUser, setPassword, toggleActive } from "./actions";

export default async function MinistersPage() {
  const currentAdmin = await requireAdmin();

  const users = await prisma.user.findMany({ orderBy: [{ isActive: "desc" }, { name: "asc" }] });

  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">Ministers</h1>

      <ul className="mt-4 flex flex-col gap-3">
        {users.map((user) => (
          <li key={user.id} className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">
                  {user.name} {!user.isActive && <span className="text-xs text-red-600">(deactivated)</span>}
                </p>
                <p className="text-sm text-slate-500">
                  {user.email} · {user.role === "ADMIN" ? "Admin" : "Minister"}
                </p>
              </div>
              {user.id !== currentAdmin.id && (
                <form action={toggleActive.bind(null, user.id, !user.isActive)}>
                  <button type="submit" className="text-sm text-slate-600 underline">
                    {user.isActive ? "Deactivate" : "Reactivate"}
                  </button>
                </form>
              )}
            </div>

            <details className="mt-2">
              <summary className="cursor-pointer text-xs text-slate-500">Edit details</summary>
              <form action={updateUser.bind(null, user.id)} className="mt-2 flex flex-col gap-2">
                <input
                  type="text"
                  name="name"
                  defaultValue={user.name}
                  required
                  placeholder="Name"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  name="email"
                  defaultValue={user.email}
                  required
                  placeholder="Email"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  name="role"
                  defaultValue={user.role}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="MINISTER">Minister</option>
                  <option value="ADMIN">Admin</option>
                </select>
                <button type="submit" className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600">
                  Save changes
                </button>
              </form>
            </details>

            <details className="mt-2">
              <summary className="cursor-pointer text-xs text-slate-500">Reset password</summary>
              <form action={setPassword.bind(null, user.id)} className="mt-2 flex flex-col gap-2">
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="New password"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button type="submit" className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600">
                  Set new password
                </button>
              </form>
            </details>
          </li>
        ))}
      </ul>

      <form action={createUser} className="mt-6 flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3">
        <h2 className="font-semibold text-slate-900">Add account</h2>
        <input
          type="text"
          name="name"
          required
          placeholder="Name"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="email"
          name="email"
          required
          placeholder="Email"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="password"
          name="password"
          required
          placeholder="Temporary password"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select name="role" defaultValue="MINISTER" className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="MINISTER">Minister</option>
          <option value="ADMIN">Admin</option>
        </select>
        <button type="submit" className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">
          Create account
        </button>
      </form>
    </div>
  );
}
