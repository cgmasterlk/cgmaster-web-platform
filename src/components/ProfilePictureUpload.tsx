"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  currentPicture: string;
  userName: string;
}

export default function ProfilePictureUpload({ currentPicture, userName }: Props) {
  const router = useRouter();
  const [picture, setPicture] = useState(currentPicture);
  const [uploading, setUploading] = useState(false);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    // Upload to Cloudinary
    const formData = new FormData();
    formData.append("file", file);
    const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
    const uploadData = await uploadRes.json();

    if (!uploadData.url) {
      alert("Upload failed!");
      setUploading(false);
      return;
    }

    // Save to database
    await fetch("/api/student/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profilePicture: uploadData.url }),
    });

    setPicture(uploadData.url);
    setUploading(false);
    router.refresh();
  }

  return (
    <div className="relative group w-24 h-24">
      {/* Profile Picture */}
      {picture ? (
        <img src={picture} alt="Profile"
          className="w-24 h-24 rounded-2xl object-cover ring-4 ring-white shadow-lg" />
      ) : (
        <div className="w-24 h-24 rounded-2xl ring-4 ring-white shadow-lg flex items-center justify-center text-4xl font-bold text-white"
          style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
          {userName?.charAt(0).toUpperCase()}
        </div>
      )}

      {/* Online dot */}
      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full ring-2 ring-white" />

      {/* Upload overlay */}
      <label className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-sm">
        {uploading ? (
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span className="text-white text-xs mt-1 font-medium">Change</span>
          </>
        )}
        <input type="file" accept="image/*" className="hidden"
          onChange={handleUpload} disabled={uploading} />
      </label>
    </div>
  );
}