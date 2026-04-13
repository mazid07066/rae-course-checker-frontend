"use client";

import SidebarShell from "@/components/SidebarShell";

const cards = [
  {
    title: "Generate Student Report",
    description: "Upload transcript and registration files for one student.",
    href: "/dashboard/upload",
    classes: "from-blue-600 to-blue-700",
  },
  {
    title: "Bulk Processing",
    description: "Generate reports for many students and download one grouped workbook.",
    href: "/dashboard/bulk-upload",
    classes: "from-cyan-600 to-sky-700",
  },
  {
    title: "Report History",
    description: "Review previous outputs and download individual reports again.",
    href: "/reports",
    classes: "from-violet-600 to-purple-700",
  },
  {
    title: "Upload Master Courses",
    description: "Upload or replace the official master course list.",
    href: "/admin/master-courses",
    classes: "from-emerald-600 to-green-700",
  },
  {
    title: "Manage Users",
    description: "Create and manage users for the system.",
    href: "/admin/users",
    classes: "from-orange-500 to-amber-600",
  },
];

export default function DashboardPage() {
  return (
    <SidebarShell title="Dashboard">
      <div className="mb-8">
        <h3 className="text-3xl font-bold tracking-tight text-slate-900">
          Welcome to the RAE Course Completion System
        </h3>
        <p className="mt-2 max-w-3xl text-slate-600">
          Manage course completion, upload master course files, process students individually or in bulk,
          and generate structured Excel reports.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <a
            key={card.title}
            href={card.href}
            className={`rounded-3xl bg-gradient-to-br ${card.classes} p-6 text-white shadow-[0_16px_40px_rgba(15,23,42,0.14)] transition hover:-translate-y-1`}
          >
            <h3 className="text-xl font-bold">{card.title}</h3>
            <p className="mt-3 text-sm leading-6 text-white/90">{card.description}</p>
          </a>
        ))}
      </div>
    </SidebarShell>
  );
}