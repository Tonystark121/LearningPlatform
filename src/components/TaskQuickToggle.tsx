"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Checkbox that marks a task DONE from the dashboard. */
export default function TaskQuickToggle({ taskId }: { taskId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function complete() {
    setBusy(true);
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "DONE" }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={complete}
      disabled={busy}
      aria-label="Mark task complete"
      className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-border-strong transition-colors hover:border-success hover:bg-success-soft disabled:opacity-50"
    >
      {busy ? (
        <span className="h-2 w-2 animate-pulse rounded-full bg-success" aria-hidden />
      ) : null}
    </button>
  );
}
