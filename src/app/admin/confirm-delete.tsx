"use client";
import { deleteBook, deleteCopy } from "./actions";

export function DeleteBook({ bookId }: { bookId: string }) {
  return (
    <form
      action={deleteBook}
      onSubmit={(event) => {
        if (!window.confirm("Hapus judul buku ini? Tindakan ini tidak dapat dibatalkan.")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="bookId" value={bookId} />
      <button className="admin-delete">Hapus judul tanpa eksemplar</button>
    </form>
  );
}

export function DeleteCopy({ copyId }: { copyId: string }) {
  return (
    <form
      action={deleteCopy}
      onSubmit={(event) => {
        if (!window.confirm("Hapus eksemplar ini? Tindakan ini tidak dapat dibatalkan.")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="copyId" value={copyId} />
      <button className="admin-delete">Hapus eksemplar tanpa riwayat</button>
    </form>
  );
}
