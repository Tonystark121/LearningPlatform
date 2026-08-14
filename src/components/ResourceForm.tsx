"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ResourceForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const el = e.currentTarget;
    const form = new FormData(el);
    try {
      const res = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: String(form.get("title") || ""),
          url: String(form.get("url") || ""),
          description: String(form.get("description") || "") || undefined,
          category: String(form.get("category") || "ARTICLE"),
          difficulty: String(form.get("difficulty") || "") || undefined,
          technologies: String(form.get("technologies") || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Couldn't share the resource. Try again.");
        return;
      }
      el.reset();
      setOpen(false);
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button className="btn btn-primary" onClick={() => setOpen(true)}>
        Share a resource
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card flex flex-col gap-4 p-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="r-title">
            Title
          </label>
          <input
            id="r-title"
            name="title"
            className="input"
            placeholder="e.g. Kubernetes networking explained"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="r-url">
            URL
          </label>
          <input
            id="r-url"
            name="url"
            type="url"
            className="input"
            placeholder="https://…"
            required
          />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="r-desc">
          Why is it good? <span className="text-faint">(optional)</span>
        </label>
        <input id="r-desc" name="description" className="input" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="r-cat">
            Type
          </label>
          <select id="r-cat" name="category" className="select" defaultValue="ARTICLE">
            <option value="ARTICLE">Article</option>
            <option value="VIDEO">Video</option>
            <option value="COURSE">Course</option>
            <option value="DOCS">Docs</option>
            <option value="BOOK">Book</option>
            <option value="REPO">Repository</option>
            <option value="CHEATSHEET">Cheatsheet</option>
            <option value="OTHER">Other</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="r-diff">
            Difficulty
          </label>
          <select id="r-diff" name="difficulty" className="select" defaultValue="">
            <option value="">Not set</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="r-tech">
            Technologies
          </label>
          <input id="r-tech" name="technologies" className="input" placeholder="docker, k8s" />
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Sharing…" : "Share"}
        </button>
      </div>
    </form>
  );
}
