"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const CATEGORIES = [
  ["QUESTION", "Question", "How does X work?"],
  ["IDEA", "Idea", "Should we build…?"],
  ["RESOURCE", "Resource", "Found something useful"],
  ["CAREER", "Career", "Interviews, roles, growth"],
  ["ARCHITECTURE", "Architecture", "Design decisions"],
  ["HELP_WANTED", "Help wanted", "I'm stuck on…"],
  ["ANNOUNCEMENT", "Announcement", "Heads up, team"],
] as const;

export default function DiscussionForm() {
  const router = useRouter();
  const [category, setCategory] = useState<string>("QUESTION");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          title: String(form.get("title") || ""),
          body: String(form.get("body") || ""),
          tags: String(form.get("tags") || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Couldn't post your discussion. Try again.");
        return;
      }
      router.push(`/discussions/${data.id}`);
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Your draft is still here — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <fieldset>
        <legend className="label">Category</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map(([key, label, hint]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              aria-pressed={category === key}
              className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                category === key
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-bg-subtle hover:border-border-strong"
              }`}
            >
              <div className="text-sm font-medium">{label}</div>
              <div className="text-xs text-faint">{hint}</div>
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="label" htmlFor="d-title">
          Title
        </label>
        <input
          id="d-title"
          name="title"
          className="input"
          placeholder="e.g. How does Java HashMap resize?"
          required
          minLength={4}
        />
      </div>

      <div>
        <label className="label" htmlFor="d-body">
          Body <span className="text-faint">(markdown &amp; code blocks welcome)</span>
        </label>
        <textarea id="d-body" name="body" className="textarea font-mono text-sm" rows={8} required />
      </div>

      <div>
        <label className="label" htmlFor="d-tags">
          Tags <span className="text-faint">(comma-separated, optional)</span>
        </label>
        <input id="d-tags" name="tags" className="input" placeholder="java, collections" />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => router.back()}
          disabled={busy}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Posting…" : "Post discussion"}
        </button>
      </div>
    </form>
  );
}
