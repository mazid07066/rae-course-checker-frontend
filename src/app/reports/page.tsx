"use client";

import { useEffect, useState } from "react";
import SidebarShell from "@/components/SidebarShell";
import { API_URL, getToken } from "@/lib/api";

type ReportItem = {
  id: number;
  student_id: string;
  student_name: string;
  latest_completed_semester: string;
  registration_semester: string;
  gpa: number;
  total_earned_credits: number;
  created_at: string;
};

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const token = getToken();

        const res = await fetch(`${API_URL}/report/history`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          setLoading(false);
          return;
        }

        const data = await res.json();
        setReports(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const handleDownload = async (studentId: string) => {
    try {
      const token = getToken();

      const res = await fetch(`${API_URL}/report/download/${studentId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const text = await res.text();
        alert(`Download failed: ${text}`);
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `${studentId}_report.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert("Download failed");
    }
  };

  return (
    <SidebarShell title="Report History">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Generated Reports</h2>
          <p className="mt-2 text-slate-500">
            Review student report history and download previously generated files.
          </p>
        </div>

        {loading ? (
          <p className="text-slate-600">Loading reports...</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-4 text-left font-semibold text-slate-700">Student ID</th>
                  <th className="p-4 text-left font-semibold text-slate-700">Student Name</th>
                  <th className="p-4 text-left font-semibold text-slate-700">Latest Semester</th>
                  <th className="p-4 text-left font-semibold text-slate-700">Registration Semester</th>
                  <th className="p-4 text-left font-semibold text-slate-700">GPA</th>
                  <th className="p-4 text-left font-semibold text-slate-700">Credits</th>
                  <th className="p-4 text-left font-semibold text-slate-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id} className="border-t border-slate-200">
                    <td className="p-4">{report.student_id}</td>
                    <td className="p-4">{report.student_name}</td>
                    <td className="p-4">{report.latest_completed_semester}</td>
                    <td className="p-4">{report.registration_semester}</td>
                    <td className="p-4">{report.gpa}</td>
                    <td className="p-4">{report.total_earned_credits}</td>
                    <td className="p-4">
                      <button
                        onClick={() => handleDownload(report.student_id)}
                        className="rounded-xl bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-700"
                      >
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </SidebarShell>
  );
}