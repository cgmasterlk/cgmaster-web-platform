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
  const [openWeek, setOpenWeek] = useState<string | null>(null);
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    weeks.forEach((week) => {
      week.days.forEach((day) => {
        day.assignments.forEach((a) => {
          if (a.submissions.length > 0) {
            map[a.id] = a.submissions[0].fileUrl;
          }
        });
      });
    });
    return map;
  });

  async function handleUpload(assignmentId: string, file: File) {
    setUploading(assignmentId);
    const formData = new FormData();
    formData.append("file", file);

    const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
    const uploadData = await uploadRes.json();

    if (!uploadData.url) {
      alert("Upload failed!");
      setUploading(null);
      return;
    }

    const submitRes = await fetch("/api/student/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignmentId, fileUrl: uploadData.url }),
    });

    if (submitRes.ok) {
      setSubmissions((prev) => ({ ...prev, [assignmentId]: uploadData.url }));
    } else {
      alert("Submission save failed!");
    }
    setUploading(null);
  }

  // Day එකක් complete ද කියලා check කරනවා
  function isDayComplete(day: Day): boolean {
    if (day.assignments.length === 0) return true;
    return day.assignments.every((a) => submissions[a.id]);
  }

  // Day එකක් unlock ද කියලා check කරනවා
  // First day always unlocked, otherwise previous day must be complete
  function isDayUnlocked(week: Week, dayIndex: number): boolean {
    if (dayIndex === 0) return true;
    const previousDay = week.days[dayIndex - 1];
    return isDayComplete(previousDay);
  }

  // Week එකක් unlock ද කියලා check කරනවා
  // First week always unlocked, otherwise previous week must be complete
  function isWeekUnlocked(weekIndex: number): boolean {
    if (weekIndex === 0) return true;
    const previousWeek = weeks[weekIndex - 1];
    return previousWeek.days.every((day) => isDayComplete(day));
  }

  if (weeks.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
        <div className="text-6xl mb-4">📭</div>
        <p className="font-medium text-gray-500 mb-1">සති නෑ</p>
        <p className="text-sm text-gray-400">මේ course එකේ තවම weeks add කරලා නෑ.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-bold text-gray-900">📅 සති</h2>
        <span className="text-xs text-purple-600 bg-purple-50 px-3 py-1 rounded-full font-medium">
          {weeks.length} සති
        </span>
      </div>

      {weeks.map((week, weekIndex) => {
        const isWeekOpen = openWeek === week.id;
        const weekUnlocked = isWeekUnlocked(weekIndex);
        const allDaysComplete = week.days.every((day) => isDayComplete(day));

        return (
          <div key={week.id}
            className={`rounded-2xl border shadow-sm overflow-hidden transition-all ${!weekUnlocked
                ? "border-gray-200 bg-gray-50 opacity-60"
                : allDaysComplete
                  ? "border-green-200 bg-white"
                  : "border-gray-100 bg-white"
              }`}
          >
            {/* Week Header */}
            <button
              onClick={() => weekUnlocked && setOpenWeek(isWeekOpen ? null : week.id)}
              className={`w-full flex items-center justify-between px-6 py-5 text-left transition-colors ${weekUnlocked ? "hover:bg-gray-50" : "cursor-not-allowed"
                }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${!weekUnlocked
                      ? "bg-gray-200 text-gray-400"
                      : allDaysComplete
                        ? "text-white"
                        : "bg-purple-100 text-purple-600"
                    }`}
                  style={weekUnlocked && allDaysComplete ? { background: "linear-gradient(135deg, #7c3aed, #4f46e5)" } : {}}
                >
                  {!weekUnlocked ? "🔒" : allDaysComplete ? "✓" : week.weekNumber}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className={`font-semibold ${weekUnlocked ? "text-gray-900" : "text-gray-400"}`}>
                      සතිය {week.weekNumber}
                    </p>
                    {!weekUnlocked && (
                      <span className="text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full font-medium">
                        🔒 Locked
                      </span>
                    )}
                    {weekUnlocked && allDaysComplete && (
                      <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full font-medium">
                        සම්පූර්ණ ✓
                      </span>
                    )}
                  </div>
                  <p className={`text-sm mt-0.5 ${weekUnlocked ? "text-gray-400" : "text-gray-300"}`}>
                    {week.title}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded-lg ${weekUnlocked ? "bg-purple-50 text-purple-500" : "bg-gray-100 text-gray-300"
                  }`}>
                  📅 {week.days.length} දවස්
                </span>
                {weekUnlocked && (
                  <span className={`text-gray-400 transition-transform ${isWeekOpen ? "rotate-180" : ""}`}>▼</span>
                )}
              </div>
            </button>

            {/* Days */}
            {isWeekOpen && weekUnlocked && (
              <div className="border-t border-gray-100">
                {week.days.length === 0 ? (
                  <div className="px-6 py-8 text-center text-gray-400">
                    <p className="text-sm">මේ week එකේ තවම days නෑ.</p>
                  </div>
                ) : (
                  week.days.map((day, dayIndex) => {
                    const isDayOpen = openDay === day.id;
                    const dayComplete = isDayComplete(day);
                    const dayUnlocked = isDayUnlocked(week, dayIndex);
                    const hasContent = day.recordings.length > 0 || day.assignments.length > 0 || day.quizzes.length > 0;

                    return (
                      <div key={day.id}
                        className={`border-b border-gray-50 last:border-0 transition-all ${!dayUnlocked
                            ? "bg-gray-50"
                            : dayComplete
                              ? "bg-green-50/30"
                              : "bg-white"
                          }`}
                      >
                        {/* Day Header */}
                        <button
                          onClick={() => dayUnlocked && setOpenDay(isDayOpen ? null : day.id)}
                          className={`w-full flex items-center justify-between px-6 py-4 text-left transition-colors ${dayUnlocked ? "hover:bg-gray-50/50" : "cursor-not-allowed"
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${!dayUnlocked
                                ? "bg-gray-200 text-gray-300"
                                : dayComplete
                                  ? "bg-green-500 text-white"
                                  : "bg-purple-100 text-purple-600"
                              }`}>
                              {!dayUnlocked ? "🔒" : dayComplete ? "✓" : `D${day.dayNumber}`}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className={`text-sm font-semibold ${dayUnlocked ? "text-gray-800" : "text-gray-300"
                                  }`}>
                                  {!dayUnlocked ? (
                                    <span className="blur-sm select-none">Day {day.dayNumber}: {day.title}</span>
                                  ) : (
                                    `Day ${day.dayNumber}: ${day.title}`
                                  )}
                                </p>
                                {!dayUnlocked && (
                                  <span className="text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full">
                                    🔒 Locked
                                  </span>
                                )}
                              </div>
                              {dayUnlocked && hasContent && (
                                <div className="flex items-center gap-2 mt-0.5">
                                  {day.recordings.length > 0 && (
                                    <span className="text-xs text-blue-400">🎥 {day.recordings.length}</span>
                                  )}
                                  {day.assignments.length > 0 && (
                                    <span className="text-xs text-orange-400">📝 {day.assignments.length}</span>
                                  )}
                                  {day.quizzes.length > 0 && (
                                    <span className="text-xs text-green-400">🧪 {day.quizzes.length}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          {dayUnlocked && (
                            <span className={`text-gray-300 text-xs transition-transform ${isDayOpen ? "rotate-180" : ""}`}>▼</span>
                          )}
                        </button>

                        {/* Day Content - Only show if unlocked and open */}
                        {isDayOpen && dayUnlocked && (
                          <div className="mx-4 mb-4 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">

                            {/* Recordings */}
                            {day.recordings.length > 0 && (
                              <div className="p-4 border-b border-gray-50">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="w-6 h-6 bg-blue-500 rounded-lg flex items-center justify-center">
                                    <span className="text-white text-xs">▶</span>
                                  </div>
                                  <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Recordings</h4>
                                  <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full ml-auto">{day.recordings.length}</span>
                                </div>
                                <div className="space-y-2">
                                  {day.recordings.map((rec) => (
                                    <a key={rec.id} href={rec.videoUrl} target="_blank" rel="noopener noreferrer"
                                      className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl hover:from-blue-100 hover:to-indigo-100 transition-all group border border-blue-100"
                                    >
                                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center text-white flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                                        ▶
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-gray-800 truncate">{rec.title}</p>
                                        <p className="text-xs text-blue-400 mt-0.5">Click to watch →</p>
                                      </div>
                                      <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm group-hover:bg-blue-500 group-hover:text-white transition-all flex-shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                          <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Assignments */}
                            {day.assignments.length > 0 && (
                              <div className="p-4 border-b border-gray-50">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="w-6 h-6 bg-orange-500 rounded-lg flex items-center justify-center">
                                    <span className="text-white text-xs">📝</span>
                                  </div>
                                  <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Assignments</h4>
                                  <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full ml-auto">{day.assignments.length}</span>
                                </div>
                                <div className="space-y-3">
                                  {day.assignments.map((assignment) => {
                                    const isSubmitted = !!submissions[assignment.id];
                                    return (
                                      <div key={assignment.id}
                                        className={`rounded-xl border overflow-hidden transition-all ${isSubmitted
                                            ? "border-green-200 bg-gradient-to-r from-green-50 to-emerald-50"
                                            : "border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50"
                                          }`}
                                      >
                                        {/* Assignment Header */}
                                        <div className="flex items-center justify-between px-4 py-3 border-b border-white/50">
                                          <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${isSubmitted ? "bg-green-500" : "bg-orange-400"}`} />
                                            <p className="font-semibold text-gray-900 text-sm">{assignment.title}</p>
                                          </div>
                                          {isSubmitted ? (
                                            <span className="flex items-center gap-1.5 text-xs bg-green-500 text-white px-3 py-1.5 rounded-xl font-medium shadow-sm">
                                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="20 6 9 17 4 12" />
                                              </svg>
                                              Submitted
                                            </span>
                                          ) : (
                                            <label className="cursor-pointer flex items-center gap-1.5 text-white text-xs font-medium px-3 py-1.5 rounded-xl transition-all hover:opacity-90 shadow-sm"
                                              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
                                            >
                                              {uploading === assignment.id ? (
                                                <>
                                                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                  Uploading...
                                                </>
                                              ) : (
                                                <>
                                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <polyline points="16 16 12 12 8 16" />
                                                    <line x1="12" y1="12" x2="12" y2="21" />
                                                    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                                  </svg>
                                                  Submit
                                                </>
                                              )}
                                              <input type="file" className="hidden"
                                                disabled={uploading === assignment.id}
                                                onChange={(e) => {
                                                  const file = e.target.files?.[0];
                                                  if (file) handleUpload(assignment.id, file);
                                                }}
                                              />
                                            </label>
                                          )}
                                        </div>

                                        {/* Assignment Details */}
                                        <div className="px-4 py-3 space-y-2">
                                          {assignment.description && (
                                            <p className="text-xs text-gray-600">{assignment.description}</p>
                                          )}
                                          <div className="flex items-center gap-3 flex-wrap">
                                            {assignment.dueDate && (
                                              <span className="flex items-center gap-1 text-xs bg-white text-red-500 border border-red-100 px-2.5 py-1 rounded-lg shadow-sm">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                  <circle cx="12" cy="12" r="10" />
                                                  <polyline points="12 6 12 12 16 14" />
                                                </svg>
                                                {new Date(assignment.dueDate).toLocaleDateString("si-LK")}
                                              </span>
                                            )}
                                            {assignment.fileUrl ? (
                                              <a href={assignment.fileUrl} target="_blank" rel="noopener noreferrer" download
                                                className="flex items-center gap-1 text-xs bg-white text-purple-600 border border-purple-100 px-2.5 py-1 rounded-lg shadow-sm hover:bg-purple-50 transition-colors"
                                              >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                                  <polyline points="7 10 12 15 17 10" />
                                                  <line x1="12" y1="15" x2="12" y2="3" />
                                                </svg>
                                                Download Assignment
                                              </a>
                                            ) : (
                                              <span className="flex items-center gap-1 text-xs bg-gray-100 text-gray-500 border border-gray-200 px-2.5 py-1 rounded-lg">
                                                No file attached
                                              </span>
                                            )}
                                            {isSubmitted && (
                                              <a href={submissions[assignment.id]} target="_blank" rel="noopener noreferrer"
                                                className="flex items-center gap-1 text-xs bg-white text-green-600 border border-green-100 px-2.5 py-1 rounded-lg shadow-sm hover:bg-green-50 transition-colors"
                                              >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                  <circle cx="12" cy="12" r="3" />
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

                            {/* Quizzes */}
                            {day.quizzes.length > 0 && (
                              <div className="p-4">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="w-6 h-6 bg-green-500 rounded-lg flex items-center justify-center">
                                    <span className="text-white text-xs font-bold">Q</span>
                                  </div>
                                  <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Quizzes</h4>
                                  <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full ml-auto">{day.quizzes.length}</span>
                                </div>
                                <div className="space-y-2">
                                  {day.quizzes.map((quiz) => (
                                    <div key={quiz.id}
                                      className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100"
                                    >
                                      <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-sm">
                                          Q
                                        </div>
                                        <div>
                                          <p className="text-sm font-semibold text-gray-800">{quiz.title}</p>
                                          <p className="text-xs text-green-500 mt-0.5">Quiz</p>
                                        </div>
                                      </div>
                                      {quiz.fileUrl && (
                                        <a href={quiz.fileUrl} target="_blank" rel="noopener noreferrer"
                                          className="flex items-center gap-1.5 text-xs bg-white text-green-600 border border-green-200 px-3 py-1.5 rounded-xl hover:bg-green-50 transition-colors font-medium shadow-sm"
                                        >
                                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                            <polyline points="7 10 12 15 17 10" />
                                            <line x1="12" y1="15" x2="12" y2="3" />
                                          </svg>
                                          Download
                                        </a>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {!hasContent && (
                              <div className="p-8 text-center text-gray-400">
                                <div className="text-4xl mb-2">📭</div>
                                <p className="text-sm">මේ day එකේ තවම content නෑ.</p>
                              </div>
                            )}

                          </div>
                        )}

                        {/* Locked message */}
                        {!dayUnlocked && (
                          <div className="px-6 py-3 text-center">
                            <p className="text-xs text-gray-300">
                              🔒 Day {dayIndex} සම්පූර්ණ කළාම unlock වෙනවා
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}