import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import ProfileForm from "@/components/ProfileForm";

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