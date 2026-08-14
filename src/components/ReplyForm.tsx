"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Two modes:
 *  - default: textarea to post a reply
 *  - markAnswerId set: small button to accept that reply as the answer
 */
export default function ReplyForm({
  discussionId,
  markAnswerId,
}: {
  discussionId: string;
  markAnswerId?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function send(payload: Record<string, unknown>) {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/discussions/${discussionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Couldn't save. Try again.");
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setError("Couldn't reach the server. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (markAnswerId) {
    return (
      <div className="mt-3">
        <button
          className="btn btn-ghost text-xs"
          disabled={busy}
          onClick={() => send({ markAnswerReplyId: markAnswerId })}
        >
          ✓ Accept as answer
        </button>
        {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const form = new FormData(el);
    const ok = await send({ reply: String(form.get("reply") || "") });
    if (ok) el.reset();
  }

  return (
    <form onSubmit={onSubmit} className="card flex flex-col gap-3 p-4">
      <label className="label" htmlFor="reply">
        Your reply
      </label>
      <textarea
        id="reply"
        name="reply"
        className="textarea font-mono text-sm"
        rows={4}
        placeholder="Share what you know — code blocks with ``` work here."
        required
      />
      {error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-end">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Posting…" : "Reply"}
        </button>
      </div>
    </form>
  );
}
