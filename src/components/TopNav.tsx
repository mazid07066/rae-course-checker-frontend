"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { setAuthToken } from "@/lib/api";

type TopNavProps = {
  user: {
    full_name: string;
    role: string;
  } | null;
};

export default function TopNav({ user }: TopNavProps) {
  const router = useRouter();
  const pathname = usePathname();

  function handleLogout() {
    setAuthToken(null);
    router.push("/");
  }

  function linkClass(path: string) {
    const isActive = pathname === path;
    return `px-4 py-2 rounded-xl text-sm font-medium transition border ${
      isActive
        ? "bg-blue-600 text-white border-blue-600 shadow"
        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
    }`;
  }

  return (
    <header className="sticky top-0 z-20 border-b bg-white/90 backdrop-blur">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">
            RAE Course Completion Checker
          </h1>
          {user && (
            <p className="text-sm text-slate-600 mt-1">
              Signed in as <span className="font-semibold">{user.full_name}</span>{" "}
              <span className="inline-flex ml-2 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                {user.role}
              </span>
            </p>
          )}
        </div>

        <nav className="flex flex-wrap gap-2">
          <Link href="/dashboard" className={linkClass("/dashboard")}>
            Dashboard
          </Link>

          <Link href="/upload" className={linkClass("/upload")}>
            Generate Report
          </Link>

          <Link href="/reports" className={linkClass("/reports")}>
            Report History
          </Link>

          {user?.role === "admin" && (
            <>
              <Link href="/admin/users" className={linkClass("/admin/users")}>
                Manage Users
              </Link>

              <Link
                href="/admin/master-courses"
                className={linkClass("/admin/master-courses")}
              >
                Master Courses
              </Link>
            </>
          )}

          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl text-sm font-medium transition border bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}