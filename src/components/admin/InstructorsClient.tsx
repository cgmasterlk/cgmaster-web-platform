"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Course {
  id: string;
  title: string;
  thumbnail: string | null;
  status: string;
}

interface InstructorCourse {
  assignedAt: string;
  course: Course;
}

interface Instructor {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  profilePicture: string | null;
  bio: string | null;
  createdAt: string;
  instructorCourses: InstructorCourse[];
}

interface Props {
  instructors: Instructor[];
  allCourses: Course[];
}

export default function InstructorsClient({ instructors, allCourses }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<Instructor | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [assignCourseId, setAssignCourseId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", bio: "" });
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", bio: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);

  // Keep the open modal's data fresh after router.refresh()
  useEffect(() => {
    if (selected) {
      const updated = instructors.find((i) => i.id === selected.id);
      if (updated) setSelected(updated);
    }
  }, [instructors]);

  async function handleAssign() {
    if (!selected || !assignCourseId) return;
    setBusy(true);
    setError("");
    const res = await fetch(`/api/admin/instructors/${selected.id}/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: assignCourseId }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Assign කරන්න බැරි වුනා");
      return;
    }
    setAssignCourseId("");
    router.refresh();
  }

  async function handleUnassign(courseId: string) {
    if (!selected) return;
    setBusy(true);
    const res = await fetch(`/api/admin/instructors/${selected.id}/courses?courseId=${courseId}`, {
      method: "DELETE",
    });
    setBusy(false);
    if (res.ok) router.refresh();
  }

  async function handleAddInstructor(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/instructors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Instructor add කරන්න බැරි වුනා");
      return;
    }
    setForm({ name: "", email: "", password: "", phone: "", bio: "" });
    setShowAddModal(false);
    router.refresh();
  }

  function openEditModal() {
    if (!selected) return;
    setEditForm({
      name: selected.name,
      email: selected.email,
      phone: selected.phone || "",
      bio: selected.bio || "",
      password: "",
    });
    setError("");
    setShowEditModal(true);
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    setError("");
    const res = await fetch(`/api/admin/instructors/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Update කරන්න බැරි වුනා");
      return;
    }
    setShowEditModal(false);
    router.refresh();
  }

  async function handleDeleteInstructor() {
    if (!selected) return;
    setBusy(true);
    const res = await fetch(`/api/admin/instructors/${selected.id}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) {
      setShowDeleteConfirm(false);
      setSelected(null);
      router.refresh();
    }
  }

  function EyeIcon({ open }: { open: boolean }) {
    return open ? (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ) : (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Instructors</h1>
          <p className="text-gray-400 text-sm mt-1">
            {instructors.length} instructor{instructors.length !== 1 ? "s" : ""} · assign courses to manage access
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all hover:opacity-90 hover:shadow-lg"
          style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Instructor
        </button>
      </div>

      {/* Grid */}
      {instructors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">No instructors yet</p>
          <p className="text-sm text-gray-400 mt-1">Add your first instructor to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {instructors.map((instructor) => (
            <div
              key={instructor.id}
              onClick={() => setSelected(instructor)}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 hover:border-purple-200 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3 mb-4">
                {instructor.profilePicture ? (
                  <img src={instructor.profilePicture} alt={instructor.name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                    {instructor.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-900 truncate group-hover:text-purple-700 transition-colors">{instructor.name}</p>
                  <p className="text-xs text-gray-400 truncate">{instructor.email}</p>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-300 group-hover:text-purple-400 flex-shrink-0 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <span className="text-xs bg-purple-50 text-purple-600 border border-purple-100 px-2.5 py-1 rounded-full font-medium">
                  {instructor.instructorCourses.length} course{instructor.instructorCourses.length !== 1 ? "s" : ""}
                </span>
                <span className="text-xs text-gray-300">
                  Joined {new Date(instructor.createdAt).toLocaleDateString("en-LK", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Assign Courses Modal ── */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}>

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
              <div className="flex items-center gap-3">
                {selected.profilePicture ? (
                  <img src={selected.profilePicture} alt={selected.name} className="w-10 h-10 rounded-xl object-cover ring-2 ring-white/30" />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white font-bold">
                    {selected.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-bold text-white">{selected.name}</p>
                  <p className="text-white/60 text-xs">{selected.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={openEditModal}
                  title="Edit instructor"
                  className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
                <button onClick={() => setShowDeleteConfirm(true)}
                  title="Delete instructor"
                  className="w-8 h-8 bg-white/10 hover:bg-red-500/80 rounded-xl flex items-center justify-center transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  </svg>
                </button>
                <button onClick={() => setSelected(null)}
                  className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Assign new course */}
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-500 mb-2">Assign a new course</p>
              <div className="flex gap-2">
                <select
                  value={assignCourseId}
                  onChange={(e) => setAssignCourseId(e.target.value)}
                  className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300"
                >
                  <option value="">Select a course...</option>
                  {allCourses
                    .filter((c) => !selected.instructorCourses.some((ic) => ic.course.id === c.id))
                    .map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                </select>
                <button
                  onClick={handleAssign}
                  disabled={!assignCourseId || busy}
                  className="text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
                >
                  Assign
                </button>
              </div>
              {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
            </div>

            {/* Assigned courses list */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <h3 className="text-sm font-bold text-gray-900 mb-3">
                Assigned Courses ({selected.instructorCourses.length})
              </h3>

              {selected.instructorCourses.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-gray-400 text-sm">No courses assigned yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {selected.instructorCourses.map((ic) => (
                    <div key={ic.course.id} className="flex items-center gap-3 bg-gray-50 rounded-xl border border-gray-100 p-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{ic.course.title}</p>
                        <p className="text-xs text-gray-400">
                          Assigned {new Date(ic.assignedAt).toLocaleDateString("en-LK", { day: "numeric", month: "short" })}
                        </p>
                      </div>
                      <button
                        onClick={() => handleUnassign(ic.course.id)}
                        disabled={busy}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 hover:text-red-500 transition-colors disabled:opacity-40"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      
      {/* ── Edit Instructor Modal ── */}
      {showEditModal && selected && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
          onClick={() => setShowEditModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}>

            <div className="flex items-center justify-between px-6 py-4"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
              <p className="font-bold text-white">Edit Instructor</p>
              <button onClick={() => setShowEditModal(false)}
                className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="px-6 py-5 space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-500">Full Name</label>
                <input required value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full mt-1 text-sm border border-gray-200 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-300" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Email</label>
                <input required type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full mt-1 text-sm border border-gray-200 text-gray-900 placeholder:text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-300" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Phone (optional)</label>
                <input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full mt-1 text-sm border border-gray-200 text-gray-900 placeholder:text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-300" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Bio (optional)</label>
                <textarea rows={2} value={editForm.bio} onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="w-full mt-1 text-sm border border-gray-200 text-gray-900 placeholder:text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-300" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">New Password (leave blank to keep current)</label>
                <div className="relative mt-1">
                  <input type={showEditPassword ? "text" : "password"} value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                    className="w-full text-sm border border-gray-200 text-gray-900 placeholder:text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-300" />
                  <button type="button" onClick={() => setShowEditPassword(!showEditPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600 transition-colors">
                    <EyeIcon open={showEditPassword} />
                  </button>
                </div>
              </div>

              {error && <p className="text-xs text-red-500">{error}</p>}

              <button type="submit" disabled={busy}
                className="w-full text-white text-sm font-semibold py-2.5 rounded-xl transition-all hover:opacity-90 disabled:opacity-50 mt-2"
                style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                {busy ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {showDeleteConfirm && selected && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
          onClick={() => setShowDeleteConfirm(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
              <p className="font-bold text-gray-900 mb-1">Delete {selected.name}?</p>
              <p className="text-sm text-gray-500 mb-1">
                This will permanently remove this instructor and unassign them from all {selected.instructorCourses.length} course{selected.instructorCourses.length !== 1 ? "s" : ""}.
              </p>
              <p className="text-sm text-red-500 font-medium mb-5">
                Any grades this instructor has given to students will also be deleted.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 text-sm font-semibold py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button onClick={handleDeleteInstructor} disabled={busy}
                  className="flex-1 text-sm font-semibold py-2.5 rounded-xl bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50">
                  {busy ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Instructor Modal ── */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}>

            <div className="flex items-center justify-between px-6 py-4"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
              <p className="font-bold text-white">Add New Instructor</p>
              <button onClick={() => setShowAddModal(false)}
                className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddInstructor} className="px-6 py-5 space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-500">Full Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full mt-1 text-sm border border-gray-200 text-gray-900 placeholder:text-gray-700 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-300" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Email</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full mt-1 text-sm border border-gray-200 text-gray-900 placeholder:text-gray-700  rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-300" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Password</label>
                <div className="relative mt-1">
                  <input required type={showPassword ? "text" : "password"} value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full text-sm border border-gray-200 text-gray-900 placeholder:text-gray-700 rounded-xl px-3 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-300" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600 transition-colors">
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Phone (optional)</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full mt-1 text-sm border border-gray-200 text-gray-900 placeholder:text-gray-700 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-300" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Bio (optional)</label>
                <textarea rows={2} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full mt-1 text-sm border border-gray-200 text-gray-900 placeholder:text-gray-700 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-300" />
              </div>

              {error && <p className="text-xs text-red-500">{error}</p>}

              <button type="submit" disabled={busy}
                className="w-full text-white text-sm font-semibold py-2.5 rounded-xl transition-all hover:opacity-90 disabled:opacity-50 mt-2"
                style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                {busy ? "Adding..." : "Add Instructor"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}