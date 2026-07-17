"use client";

import { useState } from "react";

interface Submission {
  id: string;
  fileUrl: string;
  submittedAt: string;
  type: "assignment" | "quiz";
  title: string;
  weekNumber: number;
  dayNumber: number;
  grade: {
    grade: number;
    feedback: string | null;
    gradedAt: string;
  } | null;
}

interface Student {
  id: string;
  name: string;
  email: string;
  profilePicture: string | null;
  enrolledAt: string;
  totalAssignments: number;
  submittedAssignments: number;
  progressPercent: number;
  submissions: Submission[];
}

interface Course {
  courseId: string;
  courseTitle: string;
  students: Student[];
}

interface Props {
  courseStudents: Course[];
  totalStudents: number;
}

export default function StudentsClient({ courseStudents, totalStudents }: Props) {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function openDrawer(student: Student) {
    setSelectedStudent(student);
    setDrawerOpen(true);
  }

  function closeDrawer() {
    setDrawerOpen(false);
    setTimeout(() => setSelectedStudent(null), 300);
  }

  return (
    <>
      {/* Students Content */}
      {totalStudents === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">No students enrolled yet</p>
          <p className="text-sm text-gray-400 mt-1">Students will appear here once they enroll in your courses.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {courseStudents.map((course) => (
            <div key={course.courseId}>
              {/* Course header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  </svg>
                </div>
                <h2 className="text-base font-bold text-gray-900">{course.courseTitle}</h2>
                <span className="text-xs bg-purple-50 text-purple-600 border border-purple-100 px-2.5 py-1 rounded-full font-medium">
                  {course.students.length} student{course.students.length !== 1 ? "s" : ""}
                </span>
              </div>

              {course.students.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                  <p className="text-gray-400 text-sm">No students enrolled in this course yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {course.students.map((student) => (
                    <div
                      key={student.id}
                      onClick={() => openDrawer(student)}
                      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 hover:border-purple-200 transition-all cursor-pointer group"
                    >
                      {/* Student info */}
                      <div className="flex items-center gap-3 mb-4">
                        {student.profilePicture ? (
                          <img src={student.profilePicture} alt={student.name}
                            className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                            style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-gray-900 truncate group-hover:text-purple-700 transition-colors">{student.name}</p>
                          <p className="text-xs text-gray-400 truncate">{student.email}</p>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-300 group-hover:text-purple-400 flex-shrink-0 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </div>

                      {/* Progress */}
                      <div className="mb-3">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs text-gray-500 font-medium">Assignment Progress</span>
                          <span className={`text-xs font-black ${
                            student.progressPercent === 100 ? "text-emerald-600"
                            : student.progressPercent >= 50 ? "text-violet-600"
                            : "text-orange-500"
                          }`}>
                            {student.progressPercent}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${
                              student.progressPercent === 100 ? "bg-gradient-to-r from-emerald-500 to-green-400"
                              : student.progressPercent >= 50 ? "bg-gradient-to-r from-violet-600 to-indigo-500"
                              : "bg-gradient-to-r from-orange-400 to-amber-400"
                            }`}
                            style={{ width: `${student.progressPercent}%` }}
                          />
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                        <div className="text-center">
                          <p className="text-lg font-black text-gray-900">{student.submittedAssignments}</p>
                          <p className="text-xs text-gray-400">Submitted</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-black text-gray-900">{student.totalAssignments}</p>
                          <p className="text-xs text-gray-400">Total</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-black text-gray-900">{student.totalAssignments - student.submittedAssignments}</p>
                          <p className="text-xs text-gray-400">Pending</p>
                        </div>
                        <div>
                          {student.progressPercent === 100 ? (
                            <span className="text-xs bg-emerald-100 text-emerald-600 font-semibold px-2.5 py-1.5 rounded-xl">Complete</span>
                          ) : student.progressPercent === 0 ? (
                            <span className="text-xs bg-gray-100 text-gray-500 font-semibold px-2.5 py-1.5 rounded-xl">Not started</span>
                          ) : (
                            <span className="text-xs bg-blue-100 text-blue-600 font-semibold px-2.5 py-1.5 rounded-xl">In progress</span>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-gray-300 mt-3 text-right">
                        Enrolled {new Date(student.enrolledAt).toLocaleDateString("en-LK", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Side Drawer ── */}
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          drawerOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Drawer panel */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ${
        drawerOpen ? "translate-x-0" : "translate-x-full"
      }`}>

        {selectedStudent && (
          <>
            {/* Drawer header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
              <div className="flex items-center gap-3">
                {selectedStudent.profilePicture ? (
                  <img src={selectedStudent.profilePicture} alt={selectedStudent.name}
                    className="w-10 h-10 rounded-xl object-cover ring-2 ring-white/30" />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white font-bold">
                    {selectedStudent.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-bold text-white">{selectedStudent.name}</p>
                  <p className="text-white/60 text-xs">{selectedStudent.email}</p>
                </div>
              </div>
              <button onClick={closeDrawer}
                className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Progress summary */}
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">Assignment Progress</span>
                <span className={`text-sm font-black ${
                  selectedStudent.progressPercent === 100 ? "text-emerald-600"
                  : selectedStudent.progressPercent >= 50 ? "text-violet-600"
                  : "text-orange-500"
                }`}>{selectedStudent.progressPercent}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-2.5 rounded-full ${
                    selectedStudent.progressPercent === 100 ? "bg-gradient-to-r from-emerald-500 to-green-400"
                    : selectedStudent.progressPercent >= 50 ? "bg-gradient-to-r from-violet-600 to-indigo-500"
                    : "bg-gradient-to-r from-orange-400 to-amber-400"
                  }`}
                  style={{ width: `${selectedStudent.progressPercent}%` }}
                />
              </div>
              <div className="flex items-center gap-4 mt-3">
                {[
                  { label: "Submitted", value: selectedStudent.submittedAssignments, color: "text-green-600" },
                  { label: "Pending", value: selectedStudent.totalAssignments - selectedStudent.submittedAssignments, color: "text-orange-500" },
                  { label: "Total", value: selectedStudent.totalAssignments, color: "text-gray-700" },
                ].map((s, i) => (
                  <div key={i} className="text-center flex-1 bg-white rounded-xl py-2 border border-gray-100">
                    <p className={`text-lg font-black ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-gray-400">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Submissions list */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <h3 className="text-sm font-bold text-gray-900 mb-4">
                Submissions ({selectedStudent.submissions.length})
              </h3>

              {selectedStudent.submissions.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>
                  <p className="text-gray-400 text-sm">No submissions yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedStudent.submissions.map((sub) => (
                    <div key={sub.id} className="bg-gray-50 rounded-xl border border-gray-100 p-4">

                      {/* Title + type */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{sub.title}</p>
                          <p className="text-xs text-gray-400 mt-0.5">Week {sub.weekNumber} · Day {sub.dayNumber}</p>
                        </div>
                        <span className={`text-xs font-semibold px-2 py-1 rounded-lg flex-shrink-0 ${
                          sub.type === "assignment" ? "bg-orange-100 text-orange-600" : "bg-green-100 text-green-600"
                        }`}>
                          {sub.type === "assignment" ? "Assignment" : "Quiz"}
                        </span>
                      </div>

                      {/* Grade */}
                      {sub.grade ? (
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                            sub.grade.grade >= 75 ? "bg-emerald-100 text-emerald-700"
                            : sub.grade.grade >= 50 ? "bg-orange-100 text-orange-600"
                            : "bg-red-100 text-red-600"
                          }`}>
                            {sub.grade.grade}/100 — {sub.grade.grade >= 75 ? "Pass" : sub.grade.grade >= 50 ? "Fair" : "Fail"}
                          </span>
                          {sub.grade.feedback && (
                            <span className="text-xs text-gray-400 italic truncate">"{sub.grade.feedback}"</span>
                          )}
                        </div>
                      ) : (
                        <span className="inline-block text-xs bg-orange-50 text-orange-400 px-2.5 py-1 rounded-lg mb-2">
                          Pending review
                        </span>
                      )}

                      {/* File + time */}
                      <div className="flex items-center justify-between">
                        <a href={sub.fileUrl} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                          </svg>
                          Download file
                        </a>
                        <span className="text-xs text-gray-300">
                          {new Date(sub.submittedAt).toLocaleDateString("en-LK", {
                            day: "numeric", month: "short",
                            hour: "2-digit", minute: "2-digit"
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}