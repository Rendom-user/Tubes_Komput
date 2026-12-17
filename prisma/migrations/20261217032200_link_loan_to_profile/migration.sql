-- Sambungkan relasi Loan.userId ke Profile.authUserId (identitas Supabase Auth).
-- Aman dijalankan tanpa reset database; batal otomatis jika ada baris Loan yatim.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "Loan" l
    LEFT JOIN "Profile" p ON p."authUserId" = l."userId"
    WHERE p."authUserId" IS NULL
  ) THEN
    RAISE EXCEPTION 'Terdapat baris Loan yang belum memiliki Profile terkait. Migrasi dibatalkan untuk melindungi data.';
  END IF;
END $$;

ALTER TABLE "Loan" DROP CONSTRAINT "Loan_userId_fkey";

ALTER TABLE "Loan"
  ADD CONSTRAINT "Loan_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "Profile"("authUserId")
  ON DELETE RESTRICT ON UPDATE CASCADE;
