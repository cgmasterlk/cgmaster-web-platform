"use client";

import { useState } from "react";

interface Props {
  submissionId: string;
  existingGrade: number | null;
  existingFeedback: string | null;
}

export default function GradeForm({ submissionId, existingGrade, existingFeedback }: Props) {
  const [grade, setGrade] = useState<string>(existingGrade?.toString() ?? "");
  const [feedback, setFeedback] = useState<string>(existingFeedback ?? "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError("");

    const gradeNum = parseFloat(grade);
    if (isNaN(gradeNum) || gradeNum < 0 || gradeNum > 100) {
      setError("Grade must be between 0 and 100.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/instructor/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId,
          grade: gradeNum,
          feedback: feedback.trim() || null,
        }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to save grade.");
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const gradeNum = parseFloat(grade);
  const gradeColor =
    !grade ? "text-gray-400"
    : gradeNum >= 75 ? "text-green-600"
    : gradeNum >= 50 ? "text-orange-500"
    : "text-red-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-3">

      {/* Grade input */}
      <div>
        <div className="relative">
          <input
            type="number"
            min="0"
            max="100"
            step="0.5"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            placeholder="0 – 100"
            className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-200 text-gray-700 bg-gray-50 outline-none transition-all
              focus:border-violet-400 focus:bg-white focus:shadow-[0_0_0_3px_rgba(124,58,237,0.08)]"
          />
          {grade && (
            <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black ${gradeColor}`}>
              {gradeNum >= 75 ? "Pass" : gradeNum >= 50 ? "Fair" : "Fail"}
            </span>
          )}
        </div>
      </div>

      {/* Feedback */}
      <div>
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Feedback for student (optional)"
          rows={3}
          className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-200 text-gray-700 bg-gray-50 outline-none transition-all resize-none
            focus:border-violet-400 focus:bg-white focus:shadow-[0_0_0_3px_rgba(124,58,237,0.08)] placeholder:text-gray-400"
        />
      </div>

      {/* Error */}
      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {error}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={loading || !grade}
        className="w-full flex items-center justify-center gap-2 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all hover:opacity-90 disabled:opacity-50"
        style={{ background: success ? "#10b981" : "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
      >
        {loading ? (
          <><div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
        ) : success ? (
          <><svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg> Saved!</>
        ) : (
          <><svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v14a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> {existingGrade !== null ? "Update Grade" : "Save Grade"}</>
        )}
      </button>
    </form>
  );
}