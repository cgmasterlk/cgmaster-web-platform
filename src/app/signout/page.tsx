"use client";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function SignOutPage() {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [message, setMessage] = useState("Ready to sign out safely and securely.");

  useEffect(() => {
    // Prevent direct API page UI from rendering if user lands here accidently
    document.title = "Sign out — CG Master";
  }, []);

  async function handleSignOut() {
    setIsSigningOut(true);
    setMessage("Signing you out... please wait.");
    await signOut({ redirect: false });
    window.location.href = "/login";
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-slate-900/90 p-8 shadow-[0_35px_60px_-15px_rgba(0,0,0,0.75)] backdrop-blur-xl">
        <div className="mb-6 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-violet-300/70">Sign Out</p>
          <h1 className="mt-4 text-3xl font-semibold text-white">Are you sure?</h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">This will securely end your session and return you to the login page.</p>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4 text-sm text-slate-300">
            <p>{message}</p>
          </div>

          <button
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="w-full rounded-3xl bg-gradient-to-r from-red-500 to-rose-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-500/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSigningOut ? "Signing out..." : "Sign out now"}
          </button>

          <Link href="/dashboard" className="block text-center text-sm text-slate-300 hover:text-white">
            Keep working on dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
