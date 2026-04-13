"use client";

import { useState } from "react";
import SidebarShell from "@/components/SidebarShell";
import { API_URL, getToken } from "@/lib/api";

type BulkResult = {
  student_id: string;
  student_name: string;
  latest_completed_semester: string;
  registration_semester: string;
  total_earned_credits: number;
  gpa: number;
  excel_file: string;
};

type BulkError = {
  filename: string;
  error: string;
};

export default function BulkUploadPage() {
  const [transcripts, setTranscripts] = useState<File[]>([]);
  const [registrations, setRegistrations] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<BulkResult[]>([]);
  const [errors, setErrors] = useState<BulkError[]>([]);
  const [summary, setSummary] = useState("");
  const [consolidatedFile, setConsolidatedFile] = useState("");

  const handleSubmit = async () => {
    if (transcripts.length === 0) {
      alert("Please upload at least one transcript PDF");
      return;
    }

    try {
      setLoading(true);
      setResults([]);
      setErrors([]);
      setSummary("");
      setConsolidatedFile("");

      const token = getToken();
      const formData = new FormData();

      transcripts.forEach((file) => {
        formData.append("transcript_files", file);
      });

      registrations.forEach((file) => {
        formData.append("registration_files", file);
      });

      const res = await fetch(`${API_URL}/upload/bulk-student-reports`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const text = await res.text();

      if (!res.ok) {
        alert(`Bulk processing failed: ${text}`);
        return;
      }

      const data = JSON.parse(text);
      setResults(data.reports || []);
      setErrors(data.errors || []);
      setConsolidatedFile(data.consolidated_file || "");
      setSummary(`Processed: ${data.processed_count}, Errors: ${data.error_count}`);
    } catch (error) {
      console.error(error);
      alert("Bulk upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadBulk = async () => {
    try {
      const token = getToken();

      const res = await fetch(
        `${API_URL}/report/download-bulk?file_key=${encodeURIComponent(consolidatedFile)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        const text = await res.text();
        alert(`Download failed: ${text}`);
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = consolidatedFile || "bulk_batch_grouped_report.xlsx";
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
    <SidebarShell title="Bulk Student Processing">
      <div className="grid gap-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-[0_16px_40px_rgba(15,23,42,0.06)] max-w-4xl">
          <h2 className="text-2xl font-bold mb-6">Bulk Upload</h2>

          <label className="block mb-2 font-medium">Transcript PDFs</label>
          <input
            type="file"
            accept=".pdf"
            multiple
            onChange={(e) => setTranscripts(Array.from(e.target.files || []))}
            className="mb-4"
          />

          <label className="block mb-2 font-medium">
            Registration PDFs (optional)
          </label>
          <input
            type="file"
            accept=".pdf"
            multiple
            onChange={(e) => setRegistrations(Array.from(e.target.files || []))}
            className="mb-6"
          />

          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="rounded-2xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 transition"
            >
              {loading ? "Processing..." : "Generate Bulk Reports"}
            </button>

            {consolidatedFile && (
              <button
                onClick={handleDownloadBulk}
                className="rounded-2xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 transition"
              >
                Download Consolidated Workbook
              </button>
            )}
          </div>

          {summary && (
            <div className="mt-4 rounded-xl bg-green-100 px-4 py-3 text-green-800">
              {summary}
            </div>
          )}
        </div>

        {results.length > 0 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
            <h3 className="text-xl font-bold mb-4">Processed Students</h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-4 text-left font-semibold text-slate-700">Student ID</th>
                    <th className="p-4 text-left font-semibold text-slate-700">Student Name</th>
                    <th className="p-4 text-left font-semibold text-slate-700">Batch</th>
                    <th className="p-4 text-left font-semibold text-slate-700">Semester</th>
                    <th className="p-4 text-left font-semibold text-slate-700">GPA</th>
                    <th className="p-4 text-left font-semibold text-slate-700">Credits</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((item) => (
                    <tr key={item.student_id} className="border-t border-slate-200">
                      <td className="p-4">{item.student_id}</td>
                      <td className="p-4">{item.student_name}</td>
                      <td className="p-4">{item.student_id.split("-")[0]?.slice(0, 3) || "Unknown"}</td>
                      <td className="p-4">{item.latest_completed_semester}</td>
                      <td className="p-4">{item.gpa}</td>
                      <td className="p-4">{item.total_earned_credits}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {errors.length > 0 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
            <h3 className="text-xl font-bold mb-4 text-red-700">Errors</h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-red-50">
                  <tr>
                    <th className="p-4 text-left font-semibold text-slate-700">Filename</th>
                    <th className="p-4 text-left font-semibold text-slate-700">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {errors.map((item, index) => (
                    <tr key={index} className="border-t border-slate-200">
                      <td className="p-4">{item.filename}</td>
                      <td className="p-4">{item.error}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </SidebarShell>
  );
}