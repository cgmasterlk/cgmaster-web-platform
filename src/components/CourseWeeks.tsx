"use client";

import { useState } from "react";

interface Submission {
  id: string;
  fileUrl: string;
}

interface Assignment {
  id: string;
  title: string;
  description: string | null;
  fileUrl: string | null;
  dueDate: string | null;
  submissions: Submission[];
}

interface Quiz {
  id: string;
  title: string;
  fileUrl: string | null;
  submissions: Submission[];
}

interface Recording {
  id: string;
  title: string;
  videoUrl: string;
}

interface Day {
  id: string;
  dayNumber: number;
  title: string;
  assignments: Assignment[];
  quizzes: Quiz[];
  recordings: Recording[];
}

interface Week {
  id: string;
  weekNumber: number;
  title: string;
  days: Day[];
}

interface Props {
  weeks: Week[];
  userId: string;
}

export default function CourseWeeks({ weeks, userId }: Props) {
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);

  const [submissions, setSubmissions] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    weeks.forEach((week) => {
      week.days.forEach((day) => {
        day.assignments.forEach((a) => {
          if (a.submissions.length > 0) map[`assignment-${a.id}`] = a.submissions[0].fileUrl;
        });
        day.quizzes.forEach((q) => {
          if (q.submissions.length > 0) map[`quiz-${q.id}`] = q.submissions[0].fileUrl;
        });
      });
    });
    return map;
  });

  async function handleUpload(id: string, type: "assignment" | "quiz", file: File) {
    setUploading(`${type}-${id}`);
    const formData = new FormData();
    formData.append("file", file);

    const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
    const uploadData = await uploadRes.json();

    if (!uploadData.url) {
      alert("Upload failed!");
      setUploading(null);
      return;
    }

    const body = type === "assignment"
      ? { assignmentId: id, fileUrl: uploadData.url }
      : { quizId: id, fileUrl: uploadData.url };

    const submitRes = await fetch("/api/student/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (submitRes.ok) {
      setSubmissions((prev) => ({ ...prev, [`${type}-${id}`]: uploadData.url }));
    } else {
      alert("Submission save failed!");
    }
    setUploading(null);
  }

  function isDayComplete(day: Day): boolean {
    const assignmentsDone = day.assignments.every((a) => submissions[`assignment-${a.id}`]);
    const quizzesDone = day.quizzes.every((q) => submissions[`quiz-${q.id}`]);
    return assignmentsDone && quizzesDone;
  }

  function isDayUnlocked(week: Week, dayIndex: number): boolean {
    if (dayIndex === 0) return true;
    return isDayComplete(week.days[dayIndex - 1]);
  }

  function isWeekUnlocked(weekIndex: number): boolean {
    if (weekIndex === 0) return true;
    return weeks[weekIndex - 1].days.every((day) => isDayComplete(day));
  }

  if (weeks.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
          </svg>
        </div>
        <p className="font-medium text-gray-500 mb-1">සති නෑ</p>
        <p className="text-sm text-gray-400">මේ course එකේ තවම weeks add කරලා නෑ.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900">Course Content</h2>
        <span className="text-xs text-purple-600 bg-purple-50 px-3 py-1 rounded-full font-medium border border-purple-100">
          {weeks.length} සති · {weeks.reduce((a, w) => a + w.days.length, 0)} දවස්
        </span>
      </div>

      {weeks.map((week, weekIndex) => {
        const weekUnlocked = isWeekUnlocked(weekIndex);
        const allDaysComplete = week.days.every((day) => isDayComplete(day));

        return (
          <div key={week.id} className="relative">

            {/* Week Label */}
            <div className="flex items-center gap-3 mb-2 ml-1">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold ${!weekUnlocked ? "bg-gray-100 text-gray-400"
                  : allDaysComplete ? "bg-green-100 text-green-700"
                    : "bg-purple-100 text-purple-700"
                }`}>
                {!weekUnlocked ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                ) : allDaysComplete ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                )}
                සතිය {week.weekNumber}: {week.title}
              </div>
              {!weekUnlocked && (
                <span className="text-xs text-gray-400">පෙර සතිය සම්පූර්ණ කළාම unlock වෙනවා</span>
              )}
            </div>

            {/* Days */}
            <div className="ml-4 relative">
              <div className={`absolute left-4 top-0 bottom-0 w-0.5 ${allDaysComplete ? "bg-purple-300" : weekUnlocked ? "bg-gray-200" : "bg-gray-100"
                }`} />

              {week.days.map((day, dayIndex) => {
                const isDayOpen = openDay === day.id;
                const dayComplete = isDayComplete(day);
                const dayUnlocked = weekUnlocked && isDayUnlocked(week, dayIndex);
                const hasContent = day.recordings.length > 0 || day.assignments.length > 0 || day.quizzes.length > 0;

                let stepStatus: "complete" | "active" | "locked" = "locked";
                if (!weekUnlocked) stepStatus = "locked";
                else if (dayComplete && dayUnlocked) stepStatus = "complete";
                else if (dayUnlocked) stepStatus = "active";

                return (
                  <div key={day.id} className={`relative pl-10 ${dayIndex < week.days.length - 1 ? "pb-2" : "pb-4"}`}>

                    {/* Step Circle */}
                    <div className="absolute left-0 top-3 flex items-center justify-center">
                      {stepStatus === "complete" ? (
                        <div className="w-9 h-9 rounded-full flex items-center justify-center shadow-md z-10 relative"
                          style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                      ) : stepStatus === "active" ? (
                        <div className="w-9 h-9 rounded-full border-2 border-purple-500 bg-white flex items-center justify-center shadow-md z-10 relative">
                          <div className="w-4 h-4 rounded-full bg-purple-500" />
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-full border-2 border-gray-200 bg-gray-50 flex items-center justify-center z-10 relative">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Step Card */}
                    <div className={`rounded-2xl border transition-all ${stepStatus === "complete" ? "border-purple-100 bg-white shadow-sm"
                        : stepStatus === "active" ? "border-purple-200 bg-white shadow-md ring-1 ring-purple-100"
                          : "border-gray-100 bg-gray-50/50"
                      }`}>

                      {/* Day Header */}
                      <button
                        onClick={() => dayUnlocked && setOpenDay(isDayOpen ? null : day.id)}
                        className={`w-full flex items-center justify-between px-5 py-4 text-left rounded-2xl transition-colors ${dayUnlocked ? "hover:bg-gray-50/50" : "cursor-not-allowed"
                          }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-lg ${stepStatus === "complete" ? "bg-purple-50 text-purple-600"
                                : stepStatus === "active" ? "bg-purple-100 text-purple-700"
                                  : "bg-gray-100 text-gray-400"
                              }`}>
                              Day {day.dayNumber}
                            </span>
                            {stepStatus === "complete" && (
                              <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-lg font-medium">✓ Complete</span>
                            )}
                            {stepStatus === "active" && (
                              <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-lg font-medium animate-pulse">● In Progress</span>
                            )}
                          </div>

                          {/* Title - blur when locked */}
                          <p className={`font-semibold text-sm ${stepStatus === "locked"
                              ? "blur-sm select-none text-gray-300 pointer-events-none"
                              : "text-gray-900"
                            }`}>
                            {stepStatus === "locked" ? "Locked Content" : day.title}
                          </p>

                          {dayUnlocked && hasContent && (
                            <div className="flex items-center gap-3 mt-1.5">
                              {day.recordings.length > 0 && (
                                <span className="flex items-center gap-1 text-xs text-blue-500">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" />
                                  </svg>
                                  {day.recordings.length} Recording{day.recordings.length > 1 ? "s" : ""}
                                </span>
                              )}
                              {day.assignments.length > 0 && (
                                <span className="flex items-center gap-1 text-xs text-orange-500">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                                  </svg>
                                  {day.assignments.length} Assignment{day.assignments.length > 1 ? "s" : ""}
                                </span>
                              )}
                              {day.quizzes.length > 0 && (
                                <span className="flex items-center gap-1 text-xs text-green-500">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" />
                                  </svg>
                                  {day.quizzes.length} Quiz{day.quizzes.length > 1 ? "zes" : ""}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {dayUnlocked && (
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ml-3 transition-all ${isDayOpen ? "bg-purple-100 rotate-180" : "bg-gray-100"
                            }`}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="6 9 12 15 18 9" />
                            </svg>
                          </div>
                        )}
                      </button>

                      {/* Day Content */}
                      {isDayOpen && dayUnlocked && (
                        <div className="px-5 pb-5 space-y-4 border-t border-gray-50 pt-4">

                          {/* Recordings */}
                          {day.recordings.length > 0 && (
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-5 h-5 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="currentColor">
                                    <polygon points="5 3 19 12 5 21 5 3" />
                                  </svg>
                                </div>
                                <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wide">Recordings</h4>
                                <span className="text-xs bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded-md ml-auto">{day.recordings.length}</span>
                              </div>
                              <div className="space-y-2">
                                {day.recordings.map((rec) => (
                                  <a key={rec.id} href={rec.videoUrl} target="_blank" rel="noopener noreferrer"
                                    className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl hover:from-blue-100 hover:to-indigo-100 transition-all group border border-blue-100"
                                  >
                                    <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center text-white flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                        <polygon points="5 3 19 12 5 21 5 3" />
                                      </svg>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-semibold text-gray-800 truncate">{rec.title}</p>
                                      <p className="text-xs text-blue-400 mt-0.5">Click to watch</p>
                                    </div>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-blue-300 group-hover:text-blue-500 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                      <polyline points="9 18 15 12 9 6" />
                                    </svg>
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Assignments */}
                          {day.assignments.length > 0 && (
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-5 h-5 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                                  </svg>
                                </div>
                                <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wide">Assignments</h4>
                                <span className="text-xs bg-orange-50 text-orange-500 px-1.5 py-0.5 rounded-md ml-auto">{day.assignments.length}</span>
                              </div>
                              <div className="space-y-3">
                                {day.assignments.map((assignment) => {
                                  const isSubmitted = !!submissions[`assignment-${assignment.id}`];
                                  return (
                                    <div key={assignment.id}
                                      className={`rounded-xl border overflow-hidden ${isSubmitted
                                          ? "border-green-200 bg-gradient-to-r from-green-50 to-emerald-50"
                                          : "border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50"
                                        }`}
                                    >
                                      <div className="flex items-center justify-between px-4 py-3 border-b border-white/50">
                                        <div className="flex items-center gap-2">
                                          <div className={`w-2 h-2 rounded-full ${isSubmitted ? "bg-green-500" : "bg-orange-400"}`} />
                                          <p className="font-semibold text-gray-900 text-sm">{assignment.title}</p>
                                        </div>
                                        {isSubmitted ? (
                                          <span className="flex items-center gap-1.5 text-xs bg-green-500 text-white px-3 py-1.5 rounded-xl font-medium shadow-sm">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                              <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                            Submitted
                                          </span>
                                        ) : (
                                          <label className="cursor-pointer flex items-center gap-1.5 text-white text-xs font-medium px-3 py-1.5 rounded-xl transition-all hover:opacity-90 shadow-sm"
                                            style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
                                          >
                                            {uploading === `assignment-${assignment.id}` ? (
                                              <><div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />Uploading...</>
                                            ) : (
                                              <>
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                  <polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                                </svg>
                                                Submit
                                              </>
                                            )}
                                            <input type="file" className="hidden" disabled={uploading === `assignment-${assignment.id}`}
                                              onChange={(e) => { const file = e.target.files?.[0]; if (file) handleUpload(assignment.id, "assignment", file); }}
                                            />
                                          </label>
                                        )}
                                      </div>
                                      <div className="px-4 py-3 space-y-2">
                                        {assignment.description && (
                                          <p className="text-xs text-gray-600">{assignment.description}</p>
                                        )}
                                        <div className="flex items-center gap-2 flex-wrap">
                                          {assignment.dueDate && (
                                            <span className="flex items-center gap-1 text-xs bg-white text-red-500 border border-red-100 px-2 py-1 rounded-lg shadow-sm">
                                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                                              </svg>
                                              {new Date(assignment.dueDate).toLocaleDateString("si-LK")}
                                            </span>
                                          )}
                                          {assignment.fileUrl ? (
                                            <a href={assignment.fileUrl} target="_blank" rel="noopener noreferrer"
                                              className="flex items-center gap-1 text-xs bg-white text-purple-600 border border-purple-100 px-2 py-1 rounded-lg shadow-sm hover:bg-purple-50 transition-colors"
                                            >
                                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                                              </svg>
                                              Download
                                            </a>
                                          ) : (
                                            <span className="text-xs text-gray-400 bg-gray-50 border border-gray-100 px-2 py-1 rounded-lg">No file</span>
                                          )}
                                          {isSubmitted && (
                                            <a href={submissions[`assignment-${assignment.id}`]} target="_blank" rel="noopener noreferrer"
                                              className="flex items-center gap-1 text-xs bg-white text-green-600 border border-green-100 px-2 py-1 rounded-lg shadow-sm hover:bg-green-50 transition-colors"
                                            >
                                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                                              </svg>
                                              View
                                            </a>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Quizzes */}
                          {day.quizzes.length > 0 && (
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-5 h-5 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <span className="text-white text-xs font-bold">Q</span>
                                </div>
                                <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wide">Quizzes</h4>
                                <span className="text-xs bg-green-50 text-green-500 px-1.5 py-0.5 rounded-md ml-auto">{day.quizzes.length}</span>
                              </div>
                              <div className="space-y-3">
                                {day.quizzes.map((quiz) => {
                                  const isSubmitted = !!submissions[`quiz-${quiz.id}`];
                                  return (
                                    <div key={quiz.id}
                                      className={`rounded-xl border overflow-hidden ${isSubmitted
                                          ? "border-green-200 bg-gradient-to-r from-green-50 to-emerald-50"
                                          : "border-green-100 bg-gradient-to-r from-green-50 to-teal-50"
                                        }`}
                                    >
                                      <div className="flex items-center justify-between px-4 py-3 border-b border-white/50">
                                        <div className="flex items-center gap-2">
                                          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-sm">Q</div>
                                          <p className="font-semibold text-gray-900 text-sm">{quiz.title}</p>
                                        </div>
                                        {isSubmitted ? (
                                          <span className="flex items-center gap-1.5 text-xs bg-green-500 text-white px-3 py-1.5 rounded-xl font-medium shadow-sm">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                              <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                            Submitted
                                          </span>
                                        ) : (
                                          <label className="cursor-pointer flex items-center gap-1.5 text-white text-xs font-medium px-3 py-1.5 rounded-xl transition-all hover:opacity-90 shadow-sm"
                                            style={{ background: "linear-gradient(135deg, #059669, #10b981)" }}
                                          >
                                            {uploading === `quiz-${quiz.id}` ? (
                                              <><div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />Uploading...</>
                                            ) : (
                                              <>
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                  <polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                                </svg>
                                                Submit Quiz
                                              </>
                                            )}
                                            <input type="file" className="hidden" disabled={uploading === `quiz-${quiz.id}`}
                                              onChange={(e) => { const file = e.target.files?.[0]; if (file) handleUpload(quiz.id, "quiz", file); }}
                                            />
                                          </label>
                                        )}
                                      </div>
                                      <div className="px-4 py-3">
                                        <div className="flex items-center gap-2 flex-wrap">
                                          {quiz.fileUrl && (
                                            <a href={quiz.fileUrl} target="_blank" rel="noopener noreferrer"
                                              className="flex items-center gap-1 text-xs bg-white text-green-600 border border-green-200 px-2.5 py-1 rounded-lg hover:bg-green-50 transition-colors font-medium shadow-sm"
                                            >
                                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                                              </svg>
                                              Download Quiz
                                            </a>
                                          )}
                                          {isSubmitted && (
                                            <a href={submissions[`quiz-${quiz.id}`]} target="_blank" rel="noopener noreferrer"
                                              className="flex items-center gap-1 text-xs bg-white text-green-600 border border-green-100 px-2 py-1 rounded-lg shadow-sm hover:bg-green-50 transition-colors"
                                            >
                                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                                              </svg>
                                              View Submission
                                            </a>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {!hasContent && (
                            <div className="text-center py-6 text-gray-400">
                              <p className="text-sm">මේ day එකේ තවම content නෑ.</p>
                            </div>
                          )}

                        </div>
                      )}

                      {/* Locked message */}
                      {!dayUnlocked && (
                        <div className="px-5 py-2.5 flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                          <p className="text-xs text-gray-300">Day {dayIndex} සම්පූර්ණ කළාම unlock වෙනවා</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {weekIndex < weeks.length - 1 && (
              <div className="flex items-center gap-3 my-4 ml-4">
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-xs text-gray-300 font-medium">සතිය {weekIndex + 2}</span>
                <div className="flex-1 h-px bg-gray-100" />
              </div>
            )}

          </div>
        );
      })}
    </div>
  );
}