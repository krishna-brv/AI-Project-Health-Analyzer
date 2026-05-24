import React, { useState } from "react";
import { UploadCloud } from "lucide-react";
import { api } from "../../api/client";

export default function FileUploadBox({ projectId }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function upload(file) {
    if (!file || !projectId) return;
    setLoading(true);
    setMessage("");
    const form = new FormData();
    form.append("file", file);
    try {
      const { data } = await api.post(`/projects/${projectId}/files/upload`, form, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setMessage(`Uploaded ${data.file.originalName}. Extracted ${data.extracted?.characters || 0} characters.`);
    } catch (err) {
      setMessage(err.response?.data?.message || "Upload failed. Check backend and AI service logs.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <label className="flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-white p-6 text-center shadow-soft">
        <UploadCloud size={34} className="text-sky-700" />
        <span className="mt-3 text-sm font-semibold text-ink">{loading ? "Uploading..." : "Upload reports, RAID logs, CSVs, meeting notes, PDF or DOCX"}</span>
        <span className="mt-1 text-xs text-slate-500">Files are sent to the backend and then to the AI service for extraction.</span>
        <input type="file" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
      </label>
      {message && <p className="rounded-md border border-line bg-white p-3 text-sm text-slate-700">{message}</p>}
    </div>
  );
}
