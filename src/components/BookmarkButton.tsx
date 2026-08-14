"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function BookmarkButton({
  resourceId,
  bookmarked,
  count,
}: {
  resourceId: string;
  bookmarked: boolean;
  count: number;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      await fetch(`/api/resources/${resourceId}/bookmark`, { method: "POST" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      aria-pressed={bookmarked}
      aria-label={bookmarked ? "Remove bookmark" : "Bookmark this resource"}
      className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
        bookmarked
          ? "border-accent bg-accent-soft text-accent-strong"
          : "border-border text-faint hover:border-border-strong hover:text-text"
      }`}
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2Z" />
      </svg>
      {count > 0 ? count : ""}
    </button>
  );
}
