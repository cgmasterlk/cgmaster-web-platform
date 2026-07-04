import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import ProfileForm from "@/components/ProfileForm";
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
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/dashboard" className="flex items-center gap-2 text-purple-600 hover:text-purple-700 text-sm font-medium transition-colors">
          ← Dashboard
        </Link>
      </nav>
      <div className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">මගේ ගිණුම</h1>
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
  );
}