"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

interface Notification {
  id: string;
  type: "new_submission" | "new_enrollment" | "graded_pending";
  title: string;
  message: string;
  courseTitle: string;
  courseId: string;
  studentId: string;
  timestamp: string;
  urgent: boolean;
}

export default function InstructorNotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [read, setRead] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const popupRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function fetchNotifications() {
    setLoading(true);
    const res = await fetch("/api/instructor/notifications");
    const data = await res.json();
    setNotifications(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  function handleNotificationClick(notification: Notification) {
    setRead((prev) => new Set([...prev, notification.id]));
    setOpen(false);
    router.push(`/instructor/students?student=${notification.studentId}&course=${notification.courseId}`);
  }

  const unreadCount = notifications.filter((n) => !read.has(n.id)).length;

  const typeConfig = {
    new_submission: {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      ),
      bg: "bg-orange-50",
      border: "border-orange-100",
      iconBg: "bg-orange-500",
      label: "New Submission",
    },
    new_enrollment: {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
        </svg>
      ),
      bg: "bg-indigo-50",
      border: "border-indigo-100",
      iconBg: "bg-indigo-500",
      label: "New Student",
    },
    graded_pending: {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
      bg: "bg-emerald-50",
      border: "border-emerald-100",
      iconBg: "bg-emerald-500",
      label: "Graded",
    },
  };

  return (
    <div className="relative" ref={popupRef}>
      {/* Bell Button */}
      <button
        onClick={() => setOpen(!open)}
        className={`relative w-10 h-10 flex items-center justify-center rounded-xl transition-all ${
          open ? "bg-purple-100 scale-95" : "bg-purple-50 hover:bg-purple-100 hover:scale-105"
        }`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Popup */}
      {open && (
        <div className="absolute right-0 top-13 w-[380px] rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden bg-white"
          style={{ marginTop: "8px" }}>

          {/* Header */}
          <div className="relative px-5 py-4 overflow-hidden"
            style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)" }}>
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 bg-white -translate-y-1/2 translate-x-1/2" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">Notifications</h3>
                  <p className="text-purple-200 text-xs">
                    {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center text-white transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {notifications.length > 0 && (
              <div className="flex items-center gap-2 mt-3">
                {Object.entries(typeConfig).map(([type, config]) => {
                  const count = notifications.filter((n) => n.type === type).length;
                  if (count === 0) return null;
                  return (
                    <span key={type} className="text-xs bg-white/20 text-white px-2.5 py-1 rounded-lg font-medium">
                      {count} {config.label}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* List */}
          <div className="max-h-[360px] overflow-y-auto">
            {loading ? (
              <div className="p-10 text-center">
                <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-gray-400">Loading...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-10 text-center">
                <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <p className="font-semibold text-gray-700 text-sm">All caught up!</p>
                <p className="text-xs text-gray-400 mt-1">No new activity right now</p>
              </div>
            ) : (
              <div className="p-3 space-y-2">
                {notifications.map((notification) => {
                  const config = typeConfig[notification.type];
                  const isRead = read.has(notification.id);
                  return (
                    <button
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all hover:shadow-sm group ${
                        isRead ? "opacity-50 bg-gray-50 border-gray-100" : `${config.bg} ${config.border} hover:brightness-95`
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 ${isRead ? "bg-gray-200 text-gray-400" : `${config.iconBg} text-white`} rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110`}>
                          {config.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <p className="text-sm font-bold text-gray-900 truncate">{notification.title}</p>
                            {notification.urgent && !isRead && (
                              <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-md font-medium flex-shrink-0">!</span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 leading-relaxed">{notification.message}</p>
                          <div className="flex items-center gap-3 mt-1.5">
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                              </svg>
                              {notification.courseTitle}
                            </span>
                            <span className="text-xs text-gray-400">
                              {new Date(notification.timestamp).toLocaleDateString("en-LK", { day: "numeric", month: "short" })}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 flex-shrink-0">
                          {!isRead && <div className="w-2 h-2 bg-purple-500 rounded-full" />}
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-gray-300 group-hover:text-purple-400 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between bg-gray-50">
              <button
                onClick={() => setRead(new Set(notifications.map((n) => n.id)))}
                className="text-xs text-purple-600 hover:text-purple-700 font-medium transition-colors flex items-center gap-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Mark all as read
              </button>
              <span className="text-xs text-gray-400">{notifications.length} total</span>
            </div>
          )}

          {/* View all link */}
          <div className="px-4 py-2.5 border-t border-gray-100 bg-white">
            <a href="/instructor/notifications"
              onClick={() => setOpen(false)}
              className="block text-center text-xs font-semibold text-purple-600 hover:text-purple-700 transition-colors">
              View all notifications →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}