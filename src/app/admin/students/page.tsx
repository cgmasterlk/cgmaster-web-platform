"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

type Student = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
  enrollments: { course: { id: string; title: string } }[];
};

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<{ id: string; title: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: "", email: "", password: "", phone: "" });
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignStudent, setAssignStudent] = useState<Student | null>(null);
  const [assignCourseId, setAssignCourseId] = useState("");
  const [assigningCourse, setAssigningCourse] = useState(false);
  const [assignError, setAssignError] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showStudentDetailsModal, setShowStudentDetailsModal] = useState(false);
  const [studentCourseId, setStudentCourseId] = useState("");
  const [studentAssigningCourse, setStudentAssigningCourse] = useState(false);
  const [studentAssignError, setStudentAssignError] = useState("");
  const [removingCourseId, setRemovingCourseId] = useState<string | null>(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    setLoading(true);
    const res = await fetch("/api/admin/students");
    if (res.status === 401) {
      window.location.replace("/login");
      return [] as Student[];
    }
    const data = await res.json().catch(() => null);
    if (Array.isArray(data)) {
      setStudents(data as Student[]);
      setLoading(false);
      return data as Student[];
    }

    console.error("Unexpected /api/admin/students response:", data);
    setStudents([]);
    setLoading(false);
    return [] as Student[];
  }

  async function fetchCourses() {
    const res = await fetch("/api/admin/courses");
    if (res.status === 401) {
      window.location.replace("/login");
      return;
    }
    const data = await res.json().catch(() => null);
    if (Array.isArray(data)) setCourses(data);
  }

  async function handleAddStudent(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    setError("");
    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newStudent),
    });
    if (res.ok) {
      setShowAddModal(false);
      setNewStudent({ name: "", email: "", password: "", phone: "" });
      fetchStudents();
    } else {
      const data = await res.json();
      setError(data.error || "Error occurred");
    }
    setAdding(false);
  }

  async function handleRemoveStudent(id: string, name: string) {
    if (!confirm(`"${name}" ඉවත් කරන්නද?`)) return;
    await fetch(`/api/admin/students/${id}`, { method: "DELETE" });
    fetchStudents();
  }

  async function handleOpenAssignModal(student: Student) {
    setAssignStudent(student);
    setAssignCourseId("");
    setAssignError("");
    setShowAssignModal(true);
    if (!courses.length) {
      await fetchCourses();
    }
  }

  async function handleAssignCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!assignStudent || !assignCourseId) return;

    setAssigningCourse(true);
    setAssignError("");

    const res = await fetch(`/api/admin/students/${assignStudent.id}/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: assignCourseId }),
    });

    if (res.ok) {
      setShowAssignModal(false);
      setAssignStudent(null);
      setAssignCourseId("");
      fetchStudents();
    } else {
      const data = await res.json();
      setAssignError(data.error || "Error occurred");
    }

    setAssigningCourse(false);
  }

  async function handleOpenStudentDetails(student: Student) {
    setSelectedStudent(student);
    setShowStudentDetailsModal(true);
    setStudentCourseId("");
    setStudentAssignError("");
    if (!courses.length) {
      await fetchCourses();
    }
  }

  async function handleAssignCourseToStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedStudent || !studentCourseId) return;

    setStudentAssigningCourse(true);
    setStudentAssignError("");

    const res = await fetch(`/api/admin/students/${selectedStudent.id}/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: studentCourseId }),
    });

    if (res.ok) {
      const assignedCourse = courses.find((course) => course.id === studentCourseId);
      const newEnrollment = assignedCourse
        ? { course: { id: assignedCourse.id, title: assignedCourse.title } }
        : { course: { id: studentCourseId, title: "Assigned Course" } };

      setStudents((prev) =>
        prev.map((student) =>
          student.id === selectedStudent.id
            ? { ...student, enrollments: [...student.enrollments, newEnrollment] }
            : student
        )
      );
      setSelectedStudent((prev) =>
        prev ? { ...prev, enrollments: [...prev.enrollments, newEnrollment] } : prev
      );
      setStudentCourseId("");
    } else {
      const data = await res.json();
      setStudentAssignError(data.error || "Error occurred");
    }

    setStudentAssigningCourse(false);
  }

  async function handleRemoveAssignedCourse(courseId: string) {
    if (!selectedStudent) return;

    setRemovingCourseId(courseId);
    const res = await fetch(`/api/admin/students/${selectedStudent.id}/courses`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId }),
    });

    if (res.ok) {
      const refreshedStudents = await fetchStudents();
      const refreshedStudent = refreshedStudents.find((student) => student.id === selectedStudent.id) || null;
      setSelectedStudent(refreshedStudent);
    } else {
      const data = await res.json().catch(() => null);
      setStudentAssignError(data?.error || "Failed to remove course");
    }

    setRemovingCourseId(null);
  }

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
        <Link href="/admin">
          <Image src="/logo.png" alt="CG Master" width={120} height={29} className="object-contain" />
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/admin" className="text-sm text-gray-600 hover:text-purple-600 transition-colors">← Dashboard</Link>
          <span className="bg-purple-100 text-purple-600 text-xs font-semibold px-3 py-1 rounded-full">Admin</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Students</h1>
            <p className="text-gray-500 text-sm mt-1">සිසුන් manage කරන්න</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
          >
            + Add Student
          </button>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
          <input
            type="text"
            placeholder="🔍 සිසුන් සොයන්න (නම හෝ ඊමේල්)..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg px-4 py-2.5 text-sm outline-none transition-all text-gray-900 placeholder:text-gray-400"
            style={{ border: "1.5px solid #e5e7eb", background: "#f9fafb" }}
            onFocus={e => { e.currentTarget.style.border = "1.5px solid #7c3aed"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(124,58,237,0.12)"; }}
            onBlur={e => { e.currentTarget.style.border = "1.5px solid #e5e7eb"; e.currentTarget.style.boxShadow = "none"; }}
          />
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">සිසුන් ලැයිස්තුව</h2>
            <span className="text-sm text-gray-500">{filtered.length} සිසුන්</span>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-3">⏳</div>
              <p>Loading...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-3">👥</div>
              <p>සිසුන් නැත</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">නම</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">ඊමේල්</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">දුරකථන</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Courses</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">දිනය</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(student => (
                    <tr
                      key={student.id}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => handleOpenStudentDetails(student)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold text-sm">
                            {student.name[0].toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-900 text-sm">{student.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{student.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{student.phone || "-"}</td>
                      <td className="px-6 py-4">
                        <span className="bg-purple-100 text-purple-600 text-xs font-semibold px-2 py-1 rounded-full">
                          {student.enrollments.length} courses
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(student.createdAt).toLocaleDateString("si-LK")}
                      </td>
                      <td className="px-6 py-4 flex flex-wrap gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenAssignModal(student);
                          }}
                          className="text-purple-600 hover:text-purple-700 text-sm font-medium transition-colors"
                        >
                          Assign Course
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveStudent(student.id, student.name);
                          }}
                          className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showStudentDetailsModal && selectedStudent && (
        <div className="fixed inset-0 flex items-center justify-center z-50 px-4"
          style={{ background: "rgba(15,12,41,0.85)", backdropFilter: "blur(6px)" }}>
          <div className="relative w-full max-w-2xl rounded-2xl p-7 shadow-2xl"
            style={{
              background: "linear-gradient(135deg, #1a1040 0%, #2d1b69 100%)",
              border: "1px solid rgba(167,139,250,0.25)",
            }}>
            <div className="absolute top-0 left-8 right-8 h-0.5 rounded-full"
              style={{ background: "linear-gradient(90deg, transparent, #a78bfa, #818cf8, transparent)" }} />

            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-white">👤 {selectedStudent.name}</h2>
                <p className="text-white/50 text-sm mt-1">{selectedStudent.email}</p>
              </div>
              <button
                onClick={() => {
                  setShowStudentDetailsModal(false);
                  setSelectedStudent(null);
                  setStudentCourseId("");
                  setStudentAssignError("");
                }}
                className="text-white/70 hover:text-white text-sm"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-wider text-white/50">Phone</p>
                <p className="mt-2 text-sm text-white">{selectedStudent.phone || "-"}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-wider text-white/50">Registered</p>
                <p className="mt-2 text-sm text-white">{new Date(selectedStudent.createdAt).toLocaleDateString("si-LK")}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white">Assigned Courses</h3>
                <span className="text-xs text-white/50">{selectedStudent.enrollments.length} courses</span>
              </div>

              {selectedStudent.enrollments.length === 0 ? (
                <p className="text-sm text-white/60">No courses assigned yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedStudent.enrollments.map((enrollment, index) => {
                    const courseId = enrollment.course.id || `${enrollment.course.title}-${index}`;
                    return (
                      <div key={courseId} className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2.5">
                        <span className="text-sm text-white">{enrollment.course.title}</span>
                        <button
                          onClick={() => handleRemoveAssignedCourse(courseId)}
                          disabled={removingCourseId === courseId}
                          className="text-xs text-red-300 hover:text-red-200 disabled:opacity-50"
                        >
                          {removingCourseId === courseId ? "Removing..." : "Remove"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {studentAssignError && (
              <div className="bg-red-500/20 border border-red-400/40 text-red-300 text-sm px-4 py-3 rounded-xl mb-4">
                ⚠️ {studentAssignError}
              </div>
            )}

            <form onSubmit={handleAssignCourseToStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5 uppercase tracking-wider">Assign New Course</label>
                <select
                  value={studentCourseId}
                  onChange={(e) => setStudentCourseId(e.target.value)}
                  required
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    border: "1.5px solid rgba(167,139,250,0.3)",
                    color: "#ffffff",
                  }}
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
                >
                  <option value="" style={{ color: "#111827" }}>තෝරා ගන්න</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id} style={{ color: "#111827" }}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" disabled={studentAssigningCourse}
                className="w-full font-bold py-2.5 rounded-xl text-sm text-white transition-all hover:scale-[1.02] disabled:opacity-50"
                style={{
                  background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
                  boxShadow: "0 6px 24px rgba(124,58,237,0.4)",
                }}>
                {studentAssigningCourse ? "⏳ Assigning..." : "✅ Assign Course"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showAssignModal && assignStudent && (
        <div className="fixed inset-0 flex items-center justify-center z-50 px-4"
          style={{ background: "rgba(15,12,41,0.85)", backdropFilter: "blur(6px)" }}>
          <div className="relative w-full max-w-md rounded-2xl p-7 shadow-2xl"
            style={{
              background: "linear-gradient(135deg, #1a1040 0%, #2d1b69 100%)",
              border: "1px solid rgba(167,139,250,0.25)",
            }}>
            <div className="absolute top-0 left-8 right-8 h-0.5 rounded-full"
              style={{ background: "linear-gradient(90deg, transparent, #a78bfa, #818cf8, transparent)" }} />

            <h2 className="text-lg font-bold text-white mb-1">🎓 {assignStudent.name} සඳහා පාඨමාලාව එක් කරන්න</h2>
            <p className="text-white/40 text-xs mb-5">පිළිගත් පාඨමාලාවක් තෝරා ලබා දෙන්න</p>

            {assignError && (
              <div className="bg-red-500/20 border border-red-400/40 text-red-300 text-sm px-4 py-3 rounded-xl mb-4">
                ⚠️ {assignError}
              </div>
            )}

            <form onSubmit={handleAssignCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5 uppercase tracking-wider">පාඨමාලාව</label>
                <select
                  value={assignCourseId}
                  onChange={(e) => setAssignCourseId(e.target.value)}
                  required
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    border: "1.5px solid rgba(167,139,250,0.3)",
                    color: "#ffffff",
                  }}
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
                >
                  <option value="" style={{ color: "#111827" }}>තෝරා ගන්න</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id} style={{ color: "#111827" }}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button"
                  onClick={() => { setShowAssignModal(false); setAssignStudent(null); setAssignCourseId(""); setAssignError(""); }}
                  className="flex-1 font-semibold py-2.5 rounded-xl text-sm transition-all text-white/70 hover:text-white"
                  style={{ border: "1.5px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)" }}>
                  Cancel
                </button>
                <button type="submit" disabled={assigningCourse}
                  className="flex-1 font-bold py-2.5 rounded-xl text-sm text-white transition-all hover:scale-[1.02] disabled:opacity-50"
                  style={{
                    background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
                    boxShadow: "0 6px 24px rgba(124,58,237,0.4)",
                  }}>
                  {assigningCourse ? "⏳ Adding..." : "✅ Assign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 px-4"
          style={{ background: "rgba(15,12,41,0.85)", backdropFilter: "blur(6px)" }}>
          <div className="relative w-full max-w-md rounded-2xl p-7 shadow-2xl"
            style={{
              background: "linear-gradient(135deg, #1a1040 0%, #2d1b69 100%)",
              border: "1px solid rgba(167,139,250,0.25)",
            }}>

            {/* Accent top bar */}
            <div className="absolute top-0 left-8 right-8 h-0.5 rounded-full"
              style={{ background: "linear-gradient(90deg, transparent, #a78bfa, #818cf8, transparent)" }} />

            <h2 className="text-lg font-bold text-white mb-1">🎓 නව සිසුවෙකු එකතු කරන්න</h2>
            <p className="text-white/40 text-xs mb-5">Fields සම්පූර්ණ කර Add කරන්න</p>

            {error && (
              <div className="bg-red-500/20 border border-red-400/40 text-red-300 text-sm px-4 py-3 rounded-xl mb-4">
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleAddStudent} className="space-y-4">
              {[
                { label: "👤 නම", key: "name", type: "text", placeholder: "සිසුවාගේ සම්පූර්ණ නම", required: true },
                { label: "📧 ඊමේල්", key: "email", type: "email", placeholder: "email@example.com", required: true },
                { label: "📱 දුරකථන", key: "phone", type: "tel", placeholder: "07XXXXXXXX", required: false },
                { label: "🔒 මුරපදය", key: "password", type: "password", placeholder: "අවම අකුරු 8ක්", required: true },
              ].map(field => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5 uppercase tracking-wider">{field.label}</label>
                  <input
                    type={field.type}
                    required={field.required}
                    value={newStudent[field.key as keyof typeof newStudent]}
                    onChange={e => setNewStudent({ ...newStudent, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    style={{
                      background: "rgba(255,255,255,0.07)",
                      border: "1.5px solid rgba(167,139,250,0.3)",
                      color: "#ffffff",
                      caretColor: "#a78bfa",
                    }}
                    className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all placeholder:text-white/25
                      focus:border-violet-400 focus:shadow-[0_0_0_3px_rgba(167,139,250,0.2)]"
                  />
                </div>
              ))}

              <div className="flex gap-3 pt-2">
                <button type="button"
                  onClick={() => { setShowAddModal(false); setError(""); }}
                  className="flex-1 font-semibold py-2.5 rounded-xl text-sm transition-all text-white/70 hover:text-white"
                  style={{ border: "1.5px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)" }}>
                  Cancel
                </button>
                <button type="submit" disabled={adding}
                  className="flex-1 font-bold py-2.5 rounded-xl text-sm text-white transition-all hover:scale-[1.02] disabled:opacity-50"
                  style={{
                    background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
                    boxShadow: "0 6px 24px rgba(124,58,237,0.4)",
                  }}>
                  {adding ? "⏳ Adding..." : "✅ Add Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}