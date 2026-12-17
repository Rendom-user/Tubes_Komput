# Aturan kerja proyek TapIn

Sebelum membuat perubahan apa pun, setiap anggota dan asisten AI wajib membaca `Arahan/AGENTS.md`, `Arahan/CHECKPOINT.md`, dan dokumen di `Arahan/` yang relevan dengan tugas. Periksa juga keadaan kode dan Git yang sebenarnya; jangan menganggap checkpoint sebagai bukti implementasi.

Setiap perubahan proyek wajib diikuti pembaruan `Arahan/CHECKPOINT.md` dalam pekerjaan yang sama: tuliskan perubahan, file, status, pengujian dan hasil aktual, hal yang belum diuji, serta langkah berikutnya. Perbarui dokumen arahan lain yang terdampak (misalnya DESIGN.md, ARCHITECTURE.md, ERD.md, TESTING.md, PLAN.md, dan DECISIONS.md) agar tetap sesuai dengan perubahan. Jika tidak ada perubahan pada suatu dokumen, tidak perlu mengubahnya hanya untuk mencatat aktivitas. Jangan merekayasa hasil uji atau mencentang pekerjaan yang belum selesai.

Jangan menghapus perubahan orang lain, menyimpan rahasia ke repository, atau menjalankan operasi Git yang merusak tanpa izin. Instruksi pengguna dan aturan yang lebih tinggi tetap berlaku. Aturan ini berlaku untuk semua AI yang membaca file ini; dukungan pembacaan otomatis bergantung pada alat yang digunakan, jadi berikan file ini atau instruksikan AI untuk membacanya bila diperlukan.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
