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

interface Week {
    id: string;
    weekNumber: number;
    title: string;
    assignments: Assignment[];
    quizzes: Quiz[];
    recordings: Recording[];
}

interface Props {
    weeks: Week[];
    userId: string;
}

export default function CourseWeeks({ weeks, userId }: Props) {
    const [openWeek, setOpenWeek] = useState<string | null>(null);
    const [uploading, setUploading] = useState<string | null>(null);
    const [submissions, setSubmissions] = useState<Record<string, string>>(() => {
        const map: Record<string, string> = {};
        weeks.forEach((week) => {
            week.assignments.forEach((a) => {
                if (a.submissions.length > 0) {
                    map[a.id] = a.submissions[0].fileUrl;
                }
            });
        });
        return map;
    });

    async function handleUpload(assignmentId: string, file: File) {
        setUploading(assignmentId);
        const formData = new FormData();
        formData.append("file", file);

        const uploadRes = await fetch("/api/upload", {
            method: "POST",
            body: formData,
        });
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

    if (weeks.length === 0) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-400">
                <div className="text-5xl mb-3">📭</div>
                <p>මේ course එකේ තවම weeks add කරලා නෑ.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900">සති</h2>
            {weeks.map((week) => {
                const isOpen = openWeek === week.id;
                const allSubmitted =
                    week.assignments.length > 0 &&
                    week.assignments.every((a) => submissions[a.id]);

                return (
                    <div key={week.id} className="bg-white rounded-xl border border-gray-100 shadow-sm">

                        {/* Week Header Button */}
                        <button
                            onClick={() => setOpenWeek(isOpen ? null : week.id)}
                            className="w-full flex items-center justify-between px-6 py-4 text-left"
                        >
                            <div className="flex items-center gap-3">
                                <span
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${allSubmitted
                                        ? "bg-green-100 text-green-600"
                                        : "bg-purple-100 text-purple-600"
                                        }`}
                                >
                                    {allSubmitted ? "✓" : week.weekNumber}
                                </span>
                                <div>
                                    <p className="font-semibold text-gray-900">සතිය {week.weekNumber}</p>
                                    <p className="text-sm text-gray-500">{week.title}</p>
                                </div>
                            </div>
                            <span className="text-gray-400">{isOpen ? "▲" : "▼"}</span>
                        </button>

                        {/* Week Content */}
                        {isOpen && (
                            <div className="px-6 pb-6 space-y-6 border-t border-gray-100 pt-4">

                                {/* Recordings */}
                                {week.recordings.length > 0 && (
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-700 mb-3">🎥 Recordings</h3>
                                        <div className="space-y-2">
                                            {week.recordings.map((rec) => (
                                                <a
                                                    key={rec.id}
                                                    href={rec.videoUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-purple-50 transition-colors"
                                                >
                                                    <span className="text-xl">▶️</span>
                                                    <span className="text-sm text-gray-700">{rec.title}</span>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Assignments */}
                                {week.assignments.length > 0 && (
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-700 mb-3">📝 Assignments</h3>
                                        <div className="space-y-3">
                                            {week.assignments.map((assignment) => (
                                                <div key={assignment.id} className="p-4 bg-gray-50 rounded-lg">
                                                    <p className="font-medium text-gray-900 text-sm">{assignment.title}</p>
                                                    {assignment.description && (
                                                        <p className="text-xs text-gray-500 mt-1">{assignment.description}</p>
                                                    )}
                                                    {assignment.dueDate && (
                                                        <p className="text-xs text-red-400 mt-1">
                                                            Due: {new Date(assignment.dueDate).toLocaleDateString("si-LK")}
                                                        </p>
                                                    )}

                                                    {assignment.fileUrl && (
                                                        <a
                                                            href={assignment.fileUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-block mt-2 text-xs text-purple-600 hover:underline"
                                                        >
                                                            📥 Assignment file download කරන්න
                                                        </a>
                                                    )}

                                                    <div className="mt-3">
                                                        {submissions[assignment.id] ? (
                                                            <div className="flex items-center gap-3">
                                                                <span className="text-green-600 text-xs font-medium">✅ Submit කළා</span>
                                                                <a
                                                                    href={submissions[assignment.id]}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="text-xs text-purple-600 hover:underline"
                                                                >
                                                                    බලන්න
                                                                </a>
                                                            </div>
                                                        ) : (
                                                            <label className="cursor-pointer inline-block bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors">
                                                                {uploading === assignment.id ? "Uploading..." : "📤 Submit කරන්න"}
                                                                <input
                                                                    type="file"
                                                                    className="hidden"
                                                                    disabled={uploading === assignment.id}
                                                                    onChange={(e) => {
                                                                        const file = e.target.files?.[0];
                                                                        if (file) handleUpload(assignment.id, file);
                                                                    }}
                                                                />
                                                            </label>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Quizzes */}
                                {week.quizzes.length > 0 && (
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-700 mb-3">🧪 Quizzes</h3>
                                        <div className="space-y-2">
                                            {week.quizzes.map((quiz) => (
                                                <div
                                                    key={quiz.id}
                                                    className="p-3 bg-gray-50 rounded-lg flex items-center justify-between"
                                                >
                                                    <span className="text-sm text-gray-700">{quiz.title}</span>
                                                    {quiz.fileUrl && (
                                                        <a
                                                            href={quiz.fileUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-xs text-purple-600 hover:underline"
                                                        >
                                                            📥 Download
                                                        </a>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            </div>
                        )}
                    </div>
                );
      })}
    </div >
  );
}