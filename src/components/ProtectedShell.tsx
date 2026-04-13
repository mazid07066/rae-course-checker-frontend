"use client";

import { useEffect, useState } from "react";
import { fetchCurrentUser, CurrentUser } from "@/lib/auth";

type ProtectedShellProps = {
  children: React.ReactNode;
  title: string;
  adminOnly?: boolean;
};

export default function ProtectedShell({
  children,
  title,
  adminOnly = false,
}: ProtectedShellProps) {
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
        <div className="bg-white px-6 py-4 rounded-2xl shadow-md border border-slate-200">
          <p className="text-slate-600 font-medium">Loading...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
          <div>
            <a href="/dashboard" className="text-2xl font-bold tracking-tight text-slate-900">
              RAE Course Checker
            </a>
            <p className="text-sm text-slate-500 mt-1">{title}</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-slate-800">
                {user?.full_name || user?.username}
              </p>
              <span className="inline-block mt-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 capitalize">
                {user?.role}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 py-8">{children}</section>
    </main>
  );
}