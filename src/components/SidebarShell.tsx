"use client";

import { useEffect, useState } from "react";
import { fetchCurrentUser, CurrentUser } from "@/lib/auth";

type SidebarShellProps = {
  children: React.ReactNode;
  title: string;
  adminOnly?: boolean;
};

const navItems = [
  { label: "Dashboard", href: "/dashboard", adminOnly: false },
  { label: "Single Report", href: "/dashboard/upload", adminOnly: false },
  { label: "Bulk Processing", href: "/dashboard/bulk-upload", adminOnly: false },
  { label: "Report History", href: "/reports", adminOnly: false },
  { label: "Master Courses", href: "/admin/master-courses", adminOnly: true },
  { label: "Manage Users", href: "/admin/users", adminOnly: true },
];

export default function SidebarShell({
  children,
  title,
  adminOnly = false,
}: SidebarShellProps) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await fetchCurrentUser();

      if (!currentUser) {
        window.location.href = "/";
        return;
      }

      if (adminOnly && currentUser.role !== "admin") {
        alert("Access denied");
        window.location.href = "/dashboard";
        return;
      }

      setUser(currentUser);
      setLoading(false);
    };

    loadUser();
  }, [adminOnly]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
          <p className="text-slate-600 font-medium">Loading...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="flex min-h-screen">
        <aside className="hidden lg:flex w-72 flex-col bg-slate-950 text-white">
          <div className="px-6 py-6 border-b border-slate-800">
            <h1 className="text-2xl font-bold tracking-tight">RAE Checker</h1>
            <p className="mt-2 text-sm text-slate-400">
              Course completion and reporting system
            </p>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems
              .filter((item) => !item.adminOnly || user?.role === "admin")
              .map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="block rounded-xl px-4 py-3 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition"
                >
                  {item.label}
                </a>
              ))}
          </nav>

          <div className="border-t border-slate-800 px-6 py-5">
            <p className="text-sm font-semibold">{user?.full_name || user?.username}</p>
            <p className="mt-1 text-xs text-slate-400 capitalize">{user?.role}</p>

            <button
              onClick={handleLogout}
              className="mt-4 w-full rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </aside>

        <div className="flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
            <div className="flex items-center justify-between px-6 py-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Robotics and Automation Engineering
                </p>
              </div>

              <div className="lg:hidden">
                <button
                  onClick={handleLogout}
                  className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Logout
                </button>
              </div>
            </div>
          </header>

          <section className="px-6 py-8">{children}</section>
        </div>
      </div>
    </main>
  );
}