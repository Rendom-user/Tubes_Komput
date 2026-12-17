"use client";

import { useMemo, useState } from "react";
import { saveBook } from "./actions";

export type ExistingBookSummary = {
  id: string;
  title: string;
  author: string;
  isbn: string | null;
  isArchived: boolean;
  copiesCount: number;
};

type UnitStatus = "AVAILABLE" | "READING_ROOM_ONLY" | "MAINTENANCE";

type ManualUnit = {
  key: number;
  copyCode: string;
  shelfLocation: string;
  status: UnitStatus;
};

const statusOptions: Array<{ value: UnitStatus; label: string }> = [
  { value: "AVAILABLE", label: "Tersedia" },
  { value: "READING_ROOM_ONLY", label: "Baca di tempat" },
  { value: "MAINTENANCE", label: "Perbaikan" },
];

function normalize(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function AddBookForm({
  existingBooks,
}: {
  existingBooks: ExistingBookSummary[];
}) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [unitMode, setUnitMode] = useState<"auto" | "manual">("auto");
  const [copiesCount, setCopiesCount] = useState("1");
  const [shelfLocation, setShelfLocation] = useState("");
  const [initialStatus, setInitialStatus] = useState<UnitStatus>("AVAILABLE");
  const [nextKey, setNextKey] = useState(2);
  const [manualUnits, setManualUnits] = useState<ManualUnit[]>([
    { key: 1, copyCode: "", shelfLocation: "", status: "AVAILABLE" },
  ]);
  const [duplicateAction, setDuplicateAction] = useState<"merge" | "new">("merge");

  const matchedBook = useMemo(() => {
    const normTitle = normalize(title);
    const normAuthor = normalize(author);
    const normIsbn = normalize(isbn);
    if (!normTitle && !normIsbn) return null;

    if (normIsbn) {
      const byIsbn = existingBooks.find(
        (book) => book.isbn && normalize(book.isbn) === normIsbn,
      );
      if (byIsbn) return byIsbn;
    }

    if (normTitle) {
      const byTitleAuthor = normAuthor
        ? existingBooks.find(
            (book) =>
              normalize(book.title) === normTitle &&
              normalize(book.author) === normAuthor,
          )
        : null;
      if (byTitleAuthor) return byTitleAuthor;

      const byTitleOnly = existingBooks.find(
        (book) => normalize(book.title) === normTitle,
      );
      if (byTitleOnly) return byTitleOnly;
    }

    return null;
  }, [existingBooks, title, author, isbn]);

  const canMerge = Boolean(matchedBook && !matchedBook.isArchived);
  const effectiveMerge = canMerge && duplicateAction === "merge";
  const allowDuplicate = Boolean(matchedBook && (!canMerge || duplicateAction === "new"));

  function addManualUnit() {
    if (manualUnits.length >= 20) return;
    setManualUnits((prev) => [
      ...prev,
      { key: nextKey, copyCode: "", shelfLocation: "", status: "AVAILABLE" },
    ]);
    setNextKey((k) => k + 1);
  }

  function updateManualUnit(key: number, patch: Partial<ManualUnit>) {
    setManualUnits((prev) =>
      prev.map((unit) => (unit.key === key ? { ...unit, ...patch } : unit)),
    );
  }

  function removeManualUnit(key: number) {
    setManualUnits((prev) => (prev.length <= 1 ? prev : prev.filter((u) => u.key !== key)));
  }

  const serializedManualUnits = JSON.stringify(
    manualUnits.map(({ copyCode, shelfLocation: loc, status }) => ({
      copyCode,
      shelfLocation: loc,
      status,
    })),
  );

  return (
    <form action={saveBook} className="admin-add-form">
      <input type="hidden" name="unitMode" value={unitMode} />
      {effectiveMerge && matchedBook && (
        <input type="hidden" name="targetBookId" value={matchedBook.id} />
      )}
      {allowDuplicate && <input type="hidden" name="allowDuplicate" value="1" />}
      {unitMode === "manual" && (
        <input type="hidden" name="customUnits" value={serializedManualUnits} />
      )}

      <div className="admin-form">
        <label>
          Judul
          <input
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required={!effectiveMerge}
            maxLength={200}
            placeholder="Contoh: Pemrograman Web"
          />
        </label>
        <label>
          Penulis
          <input
            name="author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required={!effectiveMerge}
            maxLength={150}
            placeholder="Nama penulis"
          />
        </label>
        <label>
          ISBN <span>(opsional)</span>
          <input
            name="isbn"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
            maxLength={32}
          />
        </label>
        <label>
          Penerbit <span>(opsional)</span>
          <input name="publisher" maxLength={150} />
        </label>
      </div>

      {matchedBook && (
        <div className="admin-duplicate-box" role="status">
          <p className="admin-duplicate-title">
            Buku serupa sudah ada: <strong>{matchedBook.title}</strong> oleh{" "}
            {matchedBook.author} ({matchedBook.copiesCount} unit,{" "}
            {matchedBook.isArchived ? "Diarsipkan" : "Aktif"}).
          </p>
          {canMerge ? (
            <div className="admin-duplicate-options">
              <label>
                <input
                  type="radio"
                  name="duplicateChoiceUi"
                  checked={duplicateAction === "merge"}
                  onChange={() => setDuplicateAction("merge")}
                />
                Gabungkan ke buku yang ada (tambah unit saja, tidak bikin kartu ganda)
              </label>
              <label>
                <input
                  type="radio"
                  name="duplicateChoiceUi"
                  checked={duplicateAction === "new"}
                  onChange={() => setDuplicateAction("new")}
                />
                Tetap buat sebagai judul baru (mis. edisi atau penulis berbeda)
              </label>
            </div>
          ) : (
            <p className="admin-duplicate-hint">
              Buku tersebut sedang diarsipkan. Kamu bisa mengaktifkannya lagi dari daftar buku,
              atau lanjut tekan tombol di bawah untuk membuat judul baru.
            </p>
          )}
        </div>
      )}

      <div className="admin-unit-config">
        <div className="admin-unit-config-head">
          <div>
            <h3>Status rinci &amp; kode buku</h3>
            <p>
              Pilih pembuatan kode otomatis yang paling cepat, atau atur kode, lokasi, dan status
              tiap buku fisik sendiri.
            </p>
          </div>
          <div className="admin-mode-toggle" role="radiogroup" aria-label="Mode pengisian unit buku">
            <button
              type="button"
              role="radio"
              aria-checked={unitMode === "auto"}
              className={unitMode === "auto" ? "is-active" : ""}
              onClick={() => setUnitMode("auto")}
            >
              Otomatis
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={unitMode === "manual"}
              className={unitMode === "manual" ? "is-active" : ""}
              onClick={() => setUnitMode("manual")}
            >
              Isi sendiri
            </button>
          </div>
        </div>

        {unitMode === "auto" ? (
          <div className="admin-form admin-form-three">
            <label>
              Jumlah unit fisik
              <input
                name="copiesCount"
                type="number"
                min={1}
                max={20}
                value={copiesCount}
                onChange={(e) => setCopiesCount(e.target.value)}
                required
              />
            </label>
            <label>
              Lokasi rak <span>(opsional)</span>
              <input
                name="shelfLocation"
                value={shelfLocation}
                onChange={(e) => setShelfLocation(e.target.value)}
                maxLength={120}
                placeholder="Bisa diisi nanti"
              />
            </label>
            <label>
              Status awal
              <select
                name="initialStatus"
                value={initialStatus}
                onChange={(e) => setInitialStatus(e.target.value as UnitStatus)}
              >
                {statusOptions.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : (
          <div className="admin-manual-units">
            {manualUnits.map((unit, index) => (
              <div key={unit.key} className="admin-manual-row">
                <label>
                  Kode buku #{index + 1} <span>(kosong = otomatis)</span>
                  <input
                    value={unit.copyCode}
                    onChange={(e) =>
                      updateManualUnit(unit.key, { copyCode: e.target.value })
                    }
                    maxLength={64}
                    pattern="[A-Za-z0-9_-]+"
                    placeholder="BK-001 (opsional)"
                  />
                </label>
                <label>
                  Lokasi rak <span>(opsional)</span>
                  <input
                    value={unit.shelfLocation}
                    onChange={(e) =>
                      updateManualUnit(unit.key, { shelfLocation: e.target.value })
                    }
                    maxLength={120}
                    placeholder="Mis. Rak A-01"
                  />
                </label>
                <label>
                  Status
                  <select
                    value={unit.status}
                    onChange={(e) =>
                      updateManualUnit(unit.key, {
                        status: e.target.value as UnitStatus,
                      })
                    }
                  >
                    {statusOptions.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="admin-row-remove"
                  onClick={() => removeManualUnit(unit.key)}
                  disabled={manualUnits.length <= 1}
                  aria-label={`Hapus baris unit ${index + 1}`}
                >
                  Hapus
                </button>
              </div>
            ))}
            <button
              type="button"
              className="admin-secondary"
              onClick={addManualUnit}
              disabled={manualUnits.length >= 20}
            >
              + Tambah unit lain ({manualUnits.length}/20)
            </button>
          </div>
        )}
      </div>

      <div className="admin-submit-row">
        <button type="submit" className="admin-button">
          {effectiveMerge ? "Tambahkan unit ke buku ini" : "Tambah buku"}
        </button>
        <p className="admin-submit-hint">
          {unitMode === "auto"
            ? "Kode buku (BK-001, BK-002, ...) dan QR/NFC langsung dibuat otomatis."
            : "Baris dengan kode kosong tetap dibuat otomatis. QR/NFC siap setelah disimpan."}
        </p>
      </div>
    </form>
  );
}
