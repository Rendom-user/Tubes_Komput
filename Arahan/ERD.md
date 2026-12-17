# ERD dan aturan data

Model konseptual awal; skema Prisma saat ini mencakup `User` (lama, 0 baris), `Session` (lama), `Book` (dengan `isArchived`), `BookCopy`, `Loan`, dan `Profile` (terhubung ke `auth.users` Supabase). `SyncRequest` dan `Notification` masih rencana. Lima migrasi (`init`, `admin_sessions_archive`, `enable_rls`, `supabase_profile`, `link_loan_to_profile`), RLS, serta indeks unik untuk satu pinjaman aktif per eksemplar sudah diterapkan pada Supabase; `Loan.userId` kini merujuk langsung ke `Profile.authUserId` (FK terverifikasi tanpa reset DB). Logika transaksi/konflik belum dibuat. Pisahkan `BOOK` sebagai judul dari `BOOK_COPY` sebagai eksemplar fisik.

```mermaid
erDiagram
    USER ||--o{ SESSION : memiliki
    USER ||--o{ LOAN : meminjam
    USER ||--o{ SYNC_REQUEST : mengirim
    USER ||--o{ NOTIFICATION : menerima
    BOOK ||--o{ BOOK_COPY : memiliki
    BOOK_COPY ||--o{ LOAN : dicatat_dalam
    BOOK_COPY ||--o{ SYNC_REQUEST : dituju
    LOAN ||--o{ NOTIFICATION : menghasilkan

    USER {
        uuid id PK
        string name
        string student_id UK
        string email UK
        string password_hash
        string role
        string telegram_chat_id
    }
    SESSION {
        uuid id PK
        uuid user_id FK
        string token_hash UK
        datetime expires_at
    }
    BOOK {
        uuid id PK
        string title
        string author
        string isbn
        string publisher
        int publication_year
        text description
    }
    BOOK_COPY {
        uuid id PK
        uuid book_id FK
        string copy_code UK
        string shelf_location
        string status
    }
    LOAN {
        uuid id PK
        uuid user_id FK
        uuid book_copy_id FK
        datetime borrowed_at
        datetime due_at
        datetime returned_at
        string status
    }
    SYNC_REQUEST {
        uuid id PK
        uuid user_id FK
        uuid book_copy_id FK
        string client_request_id UK
        string action
        string status
        datetime client_created_at
        datetime processed_at
        string result_code
        text result_message
    }
    NOTIFICATION {
        uuid id PK
        uuid user_id FK
        uuid loan_id FK
        string type
        string status
        datetime scheduled_for
        datetime sent_at
        text error_message
    }
```

## Nilai awal yang disarankan

- Peran: `STUDENT`, `ADMIN`.
- Status eksemplar: `AVAILABLE`, `BORROWED`, `READING_ROOM_ONLY`, `MAINTENANCE`.
- Status pinjaman: `ACTIVE`, `RETURNED`; keterlambatan dihitung dari tenggat dan status aktif.
- Aksi sinkronisasi: `BORROW`, `RETURN`; hasil server `PROCESSED`, `REJECTED`.
- Notifikasi: `PENDING`, `SENT`, `FAILED`.

`student_id`, `email`, dan `telegram_chat_id` dapat opsional sesuai peran dan keputusan tim. Terapkan batasan unik yang sesuai untuk nilai yang ada. Tambahkan created/updated timestamp sesuai kebutuhan implementasi.

`copy_code` wajib unik. Terapkan jaminan satu pinjaman aktif per eksemplar pada database dan operasi transaksi, termasuk ketika request bersamaan. Pastikan status `BOOK_COPY` konsisten dengan `LOAN` di dalam transaksi yang sama. `client_request_id` harus unik sesuai cakupan yang dipilih (misalnya gabungan pengguna dan ID) dan hasil permintaan yang sama dikembalikan tanpa memproses ulang. Data antrean di server baru ada setelah request diterima; antrean sebelum itu berada di IndexedDB perangkat.

## Profil Supabase Auth

Tabel `Profile` memiliki `authUserId` (FK ke `auth.users`), `name`, `studentId` unik opsional, `role` default `STUDENT`, `createdAt`, dan `updatedAt`. RLS diaktifkan tanpa kebijakan API langsung; akses aplikasi dilakukan oleh server setelah memverifikasi identitas. `Role` tidak dapat diubah melalui form profil. Sejak migrasi `20261217032200_link_loan_to_profile` (17 Desember 2026), `Loan.userId` telah terhubung langsung ke `Profile.authUserId` (`ON DELETE RESTRICT`). Tabel `User` dan `Session` lama masih dipertahankan sementara tanpa data aktif. NIM diisi sendiri dan belum diverifikasi ke institusi.
