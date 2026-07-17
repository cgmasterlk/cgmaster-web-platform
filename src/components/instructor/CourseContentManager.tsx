"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Recording {
  id: string;
  title: string;
  videoUrl: string;
}

interface Assignment {
  id: string;
  title: string;
  description: string | null;
  fileUrl: string | null;
  dueDate: string | null;
}

interface Quiz {
  id: string;
  title: string;
  fileUrl: string | null;
  dueDate: string | null;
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

interface Course {
  id: string;
  title: string;
  weeks: Week[];
}

interface Props {
  course: Course;
}

export default function CourseContentManager({ course }: Props) {
  const router = useRouter();
  const [openWeek, setOpenWeek] = useState<string | null>(null);
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Week states
  const [addingWeek, setAddingWeek] = useState(false);
  const [newWeekTitle, setNewWeekTitle] = useState("");

  // Day states
  const [addingDayToWeek, setAddingDayToWeek] = useState<string | null>(null);
  const [newDayTitle, setNewDayTitle] = useState("");

  // Content states
  const [addingContent, setAddingContent] = useState<{ dayId: string; type: "assignment" | "quiz" | "recording" } | null>(null);
  const [contentForm, setContentForm] = useState({ title: "", description: "", videoUrl: "", dueDate: "" });
  const [uploadingFile, setUploadingFile] = useState(false);
  const [contentFileUrl, setContentFileUrl] = useState("");

  async function handleFileUpload(file: File) {
    setUploadingFile(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    if (data.url) setContentFileUrl(data.url);
    setUploadingFile(false);
  }

  // Add Week
  async function handleAddWeek() {
    if (!newWeekTitle.trim()) return;
    setLoading(true);
    await fetch("/api/instructor/weeks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: course.id,
        title: newWeekTitle,
        weekNumber: course.weeks.length + 1,
      }),
    });
    setNewWeekTitle("");
    setAddingWeek(false);
    setLoading(false);
    router.refresh();
  }

  // Delete Week
  async function handleDeleteWeek(weekId: string) {
    if (!confirm("මේ week එක delete කරන්නද? (Days සහ content ත් delete වෙනවා)")) return;
    setLoading(true);
    await fetch(`/api/instructor/weeks/${weekId}`, { method: "DELETE" });
    setLoading(false);
    router.refresh();
  }

  // Add Day
  async function handleAddDay(weekId: string, currentDayCount: number) {
    if (!newDayTitle.trim()) return;
    setLoading(true);
    await fetch("/api/instructor/days", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        weekId,
        title: newDayTitle,
        dayNumber: currentDayCount + 1,
      }),
    });
    setNewDayTitle("");
    setAddingDayToWeek(null);
    setLoading(false);
    router.refresh();
  }

  // Delete Day
  async function handleDeleteDay(dayId: string) {
    if (!confirm("මේ day එක delete කරන්නද?")) return;
    setLoading(true);
    await fetch(`/api/instructor/days/${dayId}`, { method: "DELETE" });
    setLoading(false);
    router.refresh();
  }

  // Add Content
  async function handleAddContent() {
    if (!addingContent) return;
    if (!contentForm.title.trim()) return;
    setLoading(true);

    const body: any = {
      dayId: addingContent.dayId,
      title: contentForm.title,
    };

    if (addingContent.type === "assignment") {
      body.description = contentForm.description;
      body.fileUrl = contentFileUrl;
      body.dueDate = contentForm.dueDate || null;
    } else if (addingContent.type === "quiz") {
      body.fileUrl = contentFileUrl;
    } else if (addingContent.type === "recording") {
      body.videoUrl = contentForm.videoUrl;
    }

    await fetch(`/api/instructor/${addingContent.type}s`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setContentForm({ title: "", description: "", videoUrl: "", dueDate: "" });
    setContentFileUrl("");
    setAddingContent(null);
    setLoading(false);
    router.refresh();
  }

  // Delete Content
  async function handleDeleteContent(type: string, id: string) {
    if (!confirm(`මේ ${type} delete කරන්නද?`)) return;
    setLoading(true);
    await fetch(`/api/instructor/${type}s/${id}`, { method: "DELETE" });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Course Content</h2>
        <button
          onClick={() => setAddingWeek(true)}
          className="flex items-center gap-2 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all hover:opacity-90 shadow-sm"
          style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Week
        </button>
      </div>

      {/* Add Week Form */}
      {addingWeek && (
        <div className="bg-white rounded-2xl border border-purple-200 shadow-sm p-4">
          <h3 className="text-sm font-bold text-gray-700 mb-3">New Week</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newWeekTitle}
              onChange={(e) => setNewWeekTitle(e.target.value)}
              placeholder="Week title (e.g. Java Introduction)"
              className="flex-1 border border-gray-200 text-gray-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              onKeyDown={(e) => e.key === "Enter" && handleAddWeek()}
            />
            <button onClick={handleAddWeek} disabled={loading}
              className="px-4 py-2 text-white text-sm font-medium rounded-xl disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
              Add
            </button>
            <button onClick={() => setAddingWeek(false)}
              className="px-4 py-2 text-gray-500 text-sm font-medium rounded-xl bg-gray-100 hover:bg-gray-200">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Weeks */}
      {course.weeks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">Weeks නෑ</p>
          <p className="text-sm text-gray-400 mt-1">Add Week button click කරලා week add කරන්න</p>
        </div>
      ) : (
        course.weeks.map((week) => (
          <div key={week.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

            {/* Week Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-gray-50 border-b border-gray-100">
              <button
                onClick={() => setOpenWeek(openWeek === week.id ? null : week.id)}
                className="flex items-center gap-3 flex-1 text-left"
              >
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                  {week.weekNumber}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">සතිය {week.weekNumber}: {week.title}</p>
                  <p className="text-xs text-gray-400">{week.days.length} days</p>
                </div>
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setOpenWeek(openWeek === week.id ? null : week.id)}
                  className={`w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center transition-transform ${openWeek === week.id ? "rotate-180" : ""}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                <button onClick={() => handleDeleteWeek(week.id)}
                  className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center hover:bg-red-100 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Days */}
            {openWeek === week.id && (
              <div className="p-4 space-y-3">
                {week.days.map((day) => (
                  <div key={day.id} className="border border-gray-100 rounded-xl overflow-hidden">

                    {/* Day Header */}
                    <div className="flex items-center justify-between px-4 py-3 bg-gray-50/50">
                      <button
                        onClick={() => setOpenDay(openDay === day.id ? null : day.id)}
                        className="flex items-center gap-3 flex-1 text-left"
                      >
                        <div className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center text-xs font-bold text-purple-600">
                          D{day.dayNumber}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">Day {day.dayNumber}: {day.title}</p>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-xs text-blue-400">{day.recordings.length} recordings</span>
                            <span className="text-xs text-orange-400">{day.assignments.length} assignments</span>
                            <span className="text-xs text-green-400">{day.quizzes.length} quizzes</span>
                          </div>
                        </div>
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setOpenDay(openDay === day.id ? null : day.id)}
                          className={`w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center transition-transform ${openDay === day.id ? "rotate-180" : ""}`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                        <button onClick={() => handleDeleteDay(day.id)}
                          className="w-6 h-6 rounded-lg bg-red-50 flex items-center justify-center hover:bg-red-100 transition-colors">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Day Content */}
                    {openDay === day.id && (
                      <div className="p-4 space-y-4">

                        {/* Recordings */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1.5">
                              <div className="w-4 h-4 bg-blue-500 rounded flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="currentColor">
                                  <polygon points="5 3 19 12 5 21 5 3" />
                                </svg>
                              </div>
                              Recordings
                            </h4>
                            <button
                              onClick={() => setAddingContent({ dayId: day.id, type: "recording" })}
                              className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                              </svg>
                              Add
                            </button>
                          </div>
                          {day.recordings.map((rec) => (
                            <div key={rec.id} className="bg-blue-50 rounded-lg mb-1.5 overflow-hidden border border-blue-100">
                              <div className="flex items-center justify-between p-2.5">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-6 h-6 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="currentColor">
                                      <polygon points="5 3 19 12 5 21 5 3" />
                                    </svg>
                                  </div>
                                  <span className="text-xs font-medium text-gray-700 truncate">{rec.title}</span>
                                </div>
                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  <a href={rec.videoUrl} target="_blank" rel="noopener noreferrer"
                                    className="w-6 h-6 rounded flex items-center justify-center text-blue-500 hover:text-blue-700 hover:bg-blue-100 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                      <polyline points="15 3 21 3 21 9" />
                                      <line x1="10" y1="14" x2="21" y2="3" />
                                    </svg>
                                  </a>
                                  <button onClick={() => handleDeleteContent("recording", rec.id)}
                                    className="w-6 h-6 rounded flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                  </button>
                                </div>
                              </div>
                              {/* Video Preview */}
                              {rec.videoUrl.includes("youtube.com") || rec.videoUrl.includes("youtu.be") ? (
                                <div className="px-2.5 pb-2.5">
                                  <iframe
                                    src={`https://www.youtube.com/embed/${rec.videoUrl.includes("youtu.be")
                                      ? rec.videoUrl.split("youtu.be/")[1]?.split("?")[0]
                                      : rec.videoUrl.split("v=")[1]?.split("&")[0]}`}
                                    className="w-full h-36 rounded-lg"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                  />
                                </div>
                              ) : (
                                <div className="px-2.5 pb-2.5">
                                  <video src={rec.videoUrl} controls className="w-full h-36 rounded-lg bg-black" />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Assignments */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1.5">
                              <div className="w-4 h-4 bg-orange-500 rounded flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                                </svg>
                              </div>
                              Assignments
                            </h4>
                            <button
                              onClick={() => setAddingContent({ dayId: day.id, type: "assignment" })}
                              className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                              </svg>
                              Add
                            </button>
                          </div>
                          {day.assignments.map((assignment) => (
                            <div key={assignment.id} className="bg-orange-50 rounded-lg mb-1.5 overflow-hidden border border-orange-100">
                              <div className="flex items-center justify-between p-2.5">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-6 h-6 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                                    </svg>
                                  </div>
                                  <span className="text-xs font-medium text-gray-700 truncate">{assignment.title}</span>
                                </div>
                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  {assignment.fileUrl && (
                                    <a href={assignment.fileUrl} target="_blank" rel="noopener noreferrer" download
                                      className="w-6 h-6 rounded flex items-center justify-center text-orange-500 hover:text-orange-700 hover:bg-orange-100 transition-colors">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                                      </svg>
                                    </a>
                                  )}
                                  <button onClick={() => handleDeleteContent("assignment", assignment.id)}
                                    className="w-6 h-6 rounded flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                  </button>
                                </div>
                              </div>
                              {/* Assignment Details Preview */}
                              <div className="px-2.5 pb-2.5 space-y-1.5">
                                {assignment.description && (
                                  <p className="text-xs text-gray-500 bg-white/60 rounded-lg px-3 py-2">{assignment.description}</p>
                                )}
                                <div className="flex items-center gap-2 flex-wrap">
                                  {assignment.dueDate && (
                                    <span className="flex items-center gap-1 text-xs bg-white text-red-500 border border-red-100 px-2 py-1 rounded-lg">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                                      </svg>
                                      Due: {new Date(assignment.dueDate).toLocaleDateString("si-LK")}
                                    </span>
                                  )}
                                  {assignment.fileUrl && (
                                    <span className="flex items-center gap-1 text-xs bg-white text-purple-600 border border-purple-100 px-2 py-1 rounded-lg">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                                      </svg>
                                      File attached
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Quizzes */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1.5">
                              <div className="w-4 h-4 bg-green-500 rounded flex items-center justify-center">
                                <span className="text-white text-xs font-bold" style={{ fontSize: "8px" }}>Q</span>
                              </div>
                              Quizzes
                            </h4>
                            <button
                              onClick={() => setAddingContent({ dayId: day.id, type: "quiz" })}
                              className="text-xs text-green-600 hover:text-green-700 font-medium flex items-center gap-1"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                              </svg>
                              Add
                            </button>
                          </div>
                          {day.quizzes.map((quiz) => (
                            <div key={quiz.id} className="bg-green-50 rounded-lg mb-1.5 overflow-hidden border border-green-100">
                              <div className="flex items-center justify-between p-2.5">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-6 h-6 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <span className="text-white font-bold" style={{ fontSize: "9px" }}>Q</span>
                                  </div>
                                  <span className="text-xs font-medium text-gray-700 truncate">{quiz.title}</span>
                                </div>
                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  {quiz.fileUrl && (
                                    <a href={quiz.fileUrl} target="_blank" rel="noopener noreferrer"
                                      className="w-6 h-6 rounded flex items-center justify-center text-green-500 hover:text-green-700 hover:bg-green-100 transition-colors">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                                      </svg>
                                    </a>
                                  )}
                                  <button onClick={() => handleDeleteContent("quiz", quiz.id)}
                                    className="w-6 h-6 rounded flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                  </button>
                                </div>
                              </div>
                              {/* Quiz File Preview */}
                              {quiz.fileUrl && (
                                <div className="px-2.5 pb-2.5">
                                  <div className="bg-white rounded-lg p-3 flex items-center gap-3 border border-green-100">
                                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                                      </svg>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs font-medium text-gray-700">Quiz File</p>
                                      <p className="text-xs text-gray-400 truncate">{quiz.fileUrl.split("/").pop()}</p>
                                    </div>
                                    <a href={quiz.fileUrl} target="_blank" rel="noopener noreferrer"
                                      className="flex items-center gap-1 text-xs text-green-600 font-medium hover:underline flex-shrink-0">
                                      View
                                      <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="9 18 15 12 9 6" />
                                      </svg>
                                    </a>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                      </div>
                    )}
                  </div>
                ))}

                {/* Add Day */}
                {addingDayToWeek === week.id ? (
                  <div className="border border-purple-200 rounded-xl p-3">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newDayTitle}
                        onChange={(e) => setNewDayTitle(e.target.value)}
                        placeholder="Day title (e.g. Java Setup)"
                        className="flex-1 border border-gray-200 text-gray-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                        onKeyDown={(e) => e.key === "Enter" && handleAddDay(week.id, week.days.length)}
                      />
                      <button onClick={() => handleAddDay(week.id, week.days.length)} disabled={loading}
                        className="px-3 py-2 text-white text-xs font-medium rounded-xl disabled:opacity-50"
                        style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                        Add
                      </button>
                      <button onClick={() => setAddingDayToWeek(null)}
                        className="px-3 py-2 text-gray-500 text-xs rounded-xl bg-gray-100">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setAddingDayToWeek(week.id)}
                    className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-purple-300 hover:text-purple-500 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Add Day
                  </button>
                )}
              </div>
            )}
          </div>
        ))
      )}

      {/* Add Content Modal */}
      {addingContent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900">
                Add {addingContent.type.charAt(0).toUpperCase() + addingContent.type.slice(1)}
              </h3>
              <button onClick={() => { setAddingContent(null); setContentFileUrl(""); setContentForm({ title: "", description: "", videoUrl: "", dueDate: "" }); }}
                className="w-8 h-8 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center hover:bg-gray-200 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title</label>
                <input
                  type="text"
                  value={contentForm.title}
                  onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
                  placeholder={`${addingContent.type} title`}
                  className="w-full border border-gray-200 text-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Assignment specific */}
              {addingContent.type === "assignment" && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                    <textarea
                      value={contentForm.description}
                      onChange={(e) => setContentForm({ ...contentForm, description: e.target.value })}
                      placeholder="Assignment instructions..."
                      rows={3}
                      className="w-full border border-gray-200 text-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Due Date & Time</label>
                    <input
                      type="datetime-local"
                      value={contentForm.dueDate}
                      onChange={(e) => setContentForm({ ...contentForm, dueDate: e.target.value })}
                      className="w-full border border-gray-200 text-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Reference File (Optional)</label>
                    <label className="flex items-center gap-2 cursor-pointer border border-gray-200 rounded-xl px-4 py-2.5 hover:border-purple-300 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <span className="text-sm text-gray-500">
                        {uploadingFile ? "Uploading..." : contentFileUrl ? "File uploaded ✓" : "Upload file"}
                      </span>
                      <input type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); }} />
                    </label>
                  </div>
                </>
              )}

              {/* Quiz specific */}
              {addingContent.type === "quiz" && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quiz File (Optional)</label>
                  <label className="flex items-center gap-2 cursor-pointer border border-gray-200 rounded-xl px-4 py-2.5 hover:border-purple-300 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <span className="text-sm text-gray-500">
                      {uploadingFile ? "Uploading..." : contentFileUrl ? "File uploaded ✓" : "Upload quiz file"}
                    </span>
                    <input type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); }} />
                  </label>
                </div>
              )}

              {/* Recording specific */}
              {addingContent.type === "recording" && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Video URL</label>
                  <input
                    type="url"
                    value={contentForm.videoUrl}
                    onChange={(e) => setContentForm({ ...contentForm, videoUrl: e.target.value })}
                    placeholder="https://youtube.com/..."
                    className="w-full border border-gray-200 text-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-5">
              <button onClick={handleAddContent} disabled={loading || uploadingFile}
                className="flex-1 py-2.5 text-white text-sm font-medium rounded-xl disabled:opacity-50 transition-all"
                style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                {loading ? "Adding..." : "Add"}
              </button>
              <button
                onClick={() => { setAddingContent(null); setContentFileUrl(""); setContentForm({ title: "", description: "", videoUrl: "", dueDate: "" }); }}
                className="px-4 py-2.5 text-gray-500 text-sm font-medium rounded-xl bg-gray-100 hover:bg-gray-200">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}