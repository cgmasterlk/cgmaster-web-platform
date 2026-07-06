import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import ProfileForm from "@/components/ProfileForm";
import ProfilePictureUpload from "@/components/ProfilePictureUpload";
import Link from "next/link";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default async function ProfilePage() {
  const session = await auth();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) redirect("/login");

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(160deg, #f8f7ff 0%, #f0f4ff 100%)" }}>

      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/dashboard" className="flex items-center gap-2 text-purple-600 hover:text-purple-700 text-sm font-medium transition-colors group">
          <div className="w-8 h-8 bg-purple-50 group-hover:bg-purple-100 rounded-xl flex items-center justify-center transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </div>
          Dashboard
        </Link>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 rounded-xl">
          {user.profilePicture ? (
            <img src={user.profilePicture} alt="Profile" className="w-6 h-6 rounded-full object-cover" />
          ) : (
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
              {user.name?.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="text-sm text-purple-600 font-medium">{user.name}</span>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-sm text-gray-400 mt-1">Manage your personal information and security</p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left - Profile Card */}
          <div className="lg:col-span-1 space-y-4">

            {/* Profile Picture Card with Upload */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Top gradient */}
              <div className="h-24 w-full"
                style={{ background: "linear-gradient(135deg, #6d28d9 0%, #4f46e5 50%, #3b82f6 100%)" }} />

              {/* Profile Picture + Upload */}
              <div className="px-6 pb-6 -mt-12">
                <ProfilePictureUpload
                  currentPicture={user.profilePicture || ""}
                  userName={user.name}
                />
                <h2 className="text-lg font-bold text-gray-900 mt-3">{user.name}</h2>
                <p className="text-sm text-gray-400">{user.email}</p>
                {user.phone && (
                  <p className="text-sm text-gray-500 mt-1">{user.phone}</p>
                )}
                {user.bio && (
                  <p className="text-xs text-gray-400 italic mt-2 leading-relaxed">"{user.bio}"</p>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mt-5">
                  <div className="bg-purple-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500 mt-1">Student</p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500 mt-1">Active</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Account Info Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="text-sm font-bold text-gray-700 mb-4">Account Info</h3>
              <div className="space-y-3">
                {[
                  {
                    icon: (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-purple-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    ),
                    label: "Full Name",
                    value: user.name,
                    color: "bg-purple-50",
                  },
                  {
                    icon: (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    ),
                    label: "Email",
                    value: user.email,
                    color: "bg-blue-50",
                  },
                  {
                    icon: (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                        <line x1="12" y1="18" x2="12.01" y2="18" />
                      </svg>
                    ),
                    label: "Phone",
                    value: user.phone || "Not set",
                    color: "bg-green-50",
                  },
                  {
                    icon: (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                        <path d="M6 12v5c3 3 9 3 12 0v-5" />
                      </svg>
                    ),
                    label: "Role",
                    value: "Student",
                    color: "bg-orange-50",
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className={`w-8 h-8 ${item.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-400">{item.label}</p>
                      <p className="text-sm font-medium text-gray-700 truncate">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right - Edit Form */}
          <div className="lg:col-span-2">
            <ProfileForm user={{
              id: user.id,
              name: user.name,
              email: user.email,
              phone: user.phone || "",
              bio: user.bio || "",
              profilePicture: user.profilePicture || "",
            }} />
          </div>

        </div>
      </div>
    </div>
  );
}