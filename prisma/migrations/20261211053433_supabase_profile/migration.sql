-- Profil terikat ke identitas Supabase Auth; akses langsung melalui API ditutup.
CREATE TABLE "Profile" (
  "authUserId" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "studentId" TEXT,
  "role" "Role" NOT NULL DEFAULT 'STUDENT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Profile_pkey" PRIMARY KEY ("authUserId"),
  CONSTRAINT "Profile_authUserId_fkey" FOREIGN KEY ("authUserId") REFERENCES auth.users(id) ON DELETE RESTRICT
);
CREATE UNIQUE INDEX "Profile_studentId_key" ON "Profile"("studentId");
ALTER TABLE "Profile" ENABLE ROW LEVEL SECURITY;
