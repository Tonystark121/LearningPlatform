"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const NEXT: Record<string, string> = {
  TODO: "IN_PROGRESS",
  IN_PROGRESS: "DONE",
  DONE: "TODO",
};

const LABELS: Record<string, string> = {
  TODO: "Mark as in progress",
  IN_PROGRESS: "Mark as done",
  DONE: "Reset to to-do",
};

/** Cycles a roadmap topic: TODO → IN_PROGRESS → DONE → TODO. */
export default function TopicControl({
  phaseId,
  topicId,
  status,
}: {
  phaseId: string;
  topicId: string;
  status: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function cycle() {
    setBusy(true);
    try {
      await fetch("/api/journey/topic", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phaseId, topicId, status: NEXT[status] ?? "TODO" }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={cycle}
      disabled={busy}
      title={LABELS[status]}
      aria-label={LABELS[status]}
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors disabled:opacity-50 ${
        status === "DONE"
          ? "border-success bg-success-soft text-success"
          : status === "IN_PROGRESS"
            ? "border-accent bg-accent-soft"
            : "border-border-strong hover:border-accent"
      }`}
    >
      {status === "DONE" ? (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z" />
        </svg>
      ) : status === "IN_PROGRESS" ? (
        <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
      ) : null}
    </button>
  );
}
