"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    bio: string;
    profilePicture: string;
  };
}

export default function ProfileForm({ user }: Props) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [bio, setBio] = useState(user.bio);
  const [profilePicture, setProfilePicture] = useState(user.profilePicture);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMessage, setPwMessage] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  // Profile picture upload
  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (data.url) {
      setProfilePicture(data.url);
    }
    setUploading(false);
  }

  // Save profile
  async function handleSaveProfile() {
    setSaving(true);
    setMessage("");

    const res = await fetch("/api/student/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, bio, profilePicture }),
    });

    if (res.ok) {
      setMessage("✅ Profile එක save කරා!");
      router.refresh();
    } else {
      setMessage("❌ Error! Try again.");
    }
    setSaving(false);
  }

  // Change password
  async function handleChangePassword() {
    setPwMessage("");
    if (newPassword !== confirmPassword) {
      setPwMessage("❌ New passwords don't match!");
      return;
    }
    if (newPassword.length < 6) {
      setPwMessage("❌ Password must be at least 6 characters!");
      return;
    }

    setPwSaving(true);
    const res = await fetch("/api/student/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    const data = await res.json();
    if (res.ok) {
      setPwMessage("✅ Password changed!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      setPwMessage(`❌ ${data.error}`);
    }
    setPwSaving(false);
  }

  return (
    <div className="min-h-screen py-12 px-4 flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="w-full max-w-3xl space-y-8 relative">
        {/* Decorative elements */}
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>

        {/* Page Header */}
        <div className="text-center relative z-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
            My Profile
          </h1>
          <p className="text-gray-600 mt-2 text-sm">
            Manage your personal information and security settings
          </p>
        </div>

        {/* Profile Picture Card */}
        <div className="relative z-10 bg-white/70 backdrop-blur-md rounded-3xl border border-white/40 shadow-2xl shadow-purple-200/40 p-8 transition-all duration-300 hover:shadow-purple-300/50 hover:scale-[1.01]">
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full overflow-hidden ring-4 ring-purple-500/30 ring-offset-4 ring-offset-white/80 shadow-lg transition-all group-hover:ring-purple-500/50">
                {profilePicture ? (
                  <img src={profilePicture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-200 to-indigo-200 flex items-center justify-center text-5xl">
                    👤
                  </div>
                )}
              </div>
              <label className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm">
                <span className="text-white text-sm font-medium flex items-center gap-1">
                  <span>📸</span> Change
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
              </label>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
              <p className="text-gray-500 text-sm">{user.email}</p>
              <p className="text-xs text-gray-400 mt-1">Profile Picture</p>
              <div className="mt-3">
                <span className={`inline-block text-xs font-medium px-3 py-1 rounded-full ${uploading ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                  {uploading ? '⏳ Uploading...' : '✅ Ready'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details Card */}
        <div className="relative z-10 bg-white/70 backdrop-blur-md rounded-3xl border border-white/40 shadow-2xl shadow-purple-200/40 p-8 transition-all duration-300 hover:shadow-purple-300/50 hover:scale-[1.01]">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">✏️</span>
            <h2 className="text-xl font-bold text-gray-800">Edit Profile</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400 text-sm">👤</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/60 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Your full name"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email (cannot change)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400 text-sm">📧</span>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full pl-10 pr-4 py-3 bg-gray-100/60 border border-gray-200/80 rounded-xl text-sm text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400 text-sm">📱</span>
                <input
                  type="text"
                  value={phone}
                  disabled
                  className="w-full pl-10 pr-4 py-3 bg-gray-100/60 border border-gray-200/80 rounded-xl text-sm text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Bio</label>
              <div className="relative">
                <span className="absolute top-3 left-4 text-gray-400 text-sm">📝</span>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  placeholder="Tell us a little about yourself..."
                  className="w-full pl-10 pr-4 py-3 bg-white/60 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {message && (
            <div className={`mt-4 p-3 rounded-xl text-sm ${message.includes("✅") ? "bg-green-50/80 text-green-700 border border-green-200/60" : "bg-red-50/80 text-red-700 border border-red-200/60"}`}>
              {message}
            </div>
          )}

          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="mt-6 w-full sm:w-auto bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white text-sm font-semibold px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving ? "⏳ Saving..." : "💾 Save Changes"}
          </button>
        </div>

        {/* Password Change Card */}
        <div className="relative z-10 bg-white/70 backdrop-blur-md rounded-3xl border border-white/40 shadow-2xl shadow-purple-200/40 p-8 transition-all duration-300 hover:shadow-purple-300/50 hover:scale-[1.01]">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">🔒</span>
            <h2 className="text-xl font-bold text-gray-800">Change Password</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Current Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400 text-sm">🔑</span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/60 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Enter current password"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400 text-sm">🆕</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/60 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Enter new password (min 6 chars)"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400 text-sm">✅</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/60 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Confirm new password"
                />
              </div>
            </div>
          </div>

          {pwMessage && (
            <div className={`mt-4 p-3 rounded-xl text-sm ${pwMessage.includes("✅") ? "bg-green-50/80 text-green-700 border border-green-200/60" : "bg-red-50/80 text-red-700 border border-red-200/60"}`}>
              {pwMessage}
            </div>
          )}

          <button
            onClick={handleChangePassword}
            disabled={pwSaving}
            className="mt-6 w-full sm:w-auto bg-gradient-to-r from-red-400 to-pink-400 hover:from-red-500 hover:to-pink-500 text-white text-sm font-semibold px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {pwSaving ? "⏳ Changing..." : "🔑 Update Password"}
          </button>
        </div>
      </div>
    </div>
  );
}