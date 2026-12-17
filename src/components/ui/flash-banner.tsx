"use client";

import { useEffect, useState } from "react";

export function FlashBanner({
  message,
  className,
  removeParams,
}: {
  message: string;
  className: string;
  removeParams: string[];
}) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    let changed = false;
    for (const key of removeParams) {
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key);
        changed = true;
      }
    }
    if (changed) {
      const next = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(null, "", next);
    }
  }, [removeParams]);

  if (dismissed) return null;

  return (
    <div role="status" className={`flash-banner ${className}`}>
      <span>{message}</span>
      <button
        type="button"
        className="flash-banner-close"
        onClick={() => setDismissed(true)}
        aria-label="Tutup pemberitahuan"
      >
        ×
      </button>
    </div>
  );
}
