"use client";

import { useState } from "react";
import SidebarShell from "@/components/SidebarShell";
import { API_URL, getToken } from "@/lib/api";

export default function UploadPage() {
  const [transcript, setTranscript] = useState<File | null>(null);
  const [registration, setRegistration] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async () => {
    if (!transcript) {
      alert("Please upload transcript PDF");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const token = getToken();
      const formData = new FormData();
      formData.append("transcript_file", transcript);

      if (registration) {
        formData.append("registration_file", registration);
      }

      const res = await fetch(`${API_URL}/upload/student-report`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const text = await res.text();

      if (!res.ok) {
        alert(`Processing failed: ${text}`);
        return;
      }

      const data = JSON.parse(text);
      setMessage(`Report generated for ${data.student_name}`);

      const downloadRes = await fetch(`${API_URL}/report/download/${data.student_id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!downloadRes.ok) {
        const errText = await downloadRes.text();
        alert(`Download failed: ${errText}`);
        return;
      }

      const blob = await downloadRes.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `${data.student_id}_report.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarShell title="Generate Student Report">
      <div className="max-w-2xl bg-white rounded-2xl shadow p-8">
        {message && (
          <div className="mb-4 rounded-lg bg-green-100 text-green-800 px-4 py-3">
            {message}
          </div>
        )}

        <label className="block mb-2 font-medium">Transcript PDF</label>
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => setTranscript(e.target.files?.[0] || null)}
          className="mb-4"
        />

        <label className="block mb-2 font-medium">Registration PDF (optional)</label>
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => setRegistration(e.target.files?.[0] || null)}
          className="mb-6"
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
        >
          {loading ? "Generating..." : "Generate and Download"}
        </button>
      </div>
    </SidebarShell>
  );
}