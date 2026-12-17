/**
 * Kebijakan transaksi peminjaman TapIn (lihat Arahan/DECISIONS.md).
 * - LOAN_DURATION_DAYS: 7 hari (disepakati 17 Desember 2026).
 * - ALLOW_ADMIN_RETURN: true — peminjam sendiri atau admin boleh memproses pengembalian.
 * - MAX_ACTIVE_LOANS_PER_USER: null — batas kuota belum diputuskan pengguna, jadi tidak di-hardcode.
 */
export const LOAN_DURATION_DAYS = 7;
export const ALLOW_ADMIN_RETURN = true;
export const MAX_ACTIVE_LOANS_PER_USER: number | null = null;
