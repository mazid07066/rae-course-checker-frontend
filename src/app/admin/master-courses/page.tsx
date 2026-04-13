"use client";

import { useState } from "react";
import SidebarShell from "@/components/SidebarShell";
import { API_URL, getToken } from "@/lib/api";

export default function MasterUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a DOCX file");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const token = getToken();
      const formData = new FormData();
      formData.append("course_file", file);

      const res = await fetch(`${API_URL}/admin/master-courses/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const text = await res.text();

      if (!res.ok) {
        alert(`Upload failed: ${text}`);
        return;
      }

      const data = JSON.parse(text);
      setMessage(`Master course uploaded successfully. Total courses: ${data.total_courses}`);
    } catch (error) {
      console.error(error);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarShell title="Master Course Upload" adminOnly>
      <div className="max-w-2xl bg-white rounded-2xl shadow p-8">
        {message && (
          <div className="mb-4 rounded-lg bg-green-100 text-green-800 px-4 py-3">
            {message}
          </div>
        )}

        <input
          type="file"
          accept=".docx"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="mb-6"
        />

        <button
          onClick={handleUpload}
          disabled={loading}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg"
        >
          {loading ? "Uploading..." : "Upload"}
        </button>
      </div>
    </SidebarShell>
  );
}