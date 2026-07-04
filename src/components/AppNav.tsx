import Link from "next/link";
import { logoutAction } from "@/app/actions";

interface AppNavProps {
  name: string;
  role: "ADMIN" | "MINISTER";
}

const MINISTER_LINKS = [{ href: "/", label: "My Schedule" }];
const ADMIN_LINKS = [
  { href: "/admin", label: "Sundays" },
  { href: "/admin/ministers", label: "Ministers" },
];

export function AppNav({ name, role }: AppNavProps) {
  const links = role === "ADMIN" ? ADMIN_LINKS : MINISTER_LINKS;

  return (
    <>
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">Feast Ormoc</p>
          <p className="text-xs text-slate-500">Hi, {name}</p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600"
          >
            Log out
          </button>
        </form>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        {[...links, { href: "/profile", label: "Profile" }].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex-1 py-3 text-center text-sm font-medium text-slate-600 active:bg-slate-50"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
