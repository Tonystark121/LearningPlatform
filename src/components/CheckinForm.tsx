"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CheckinForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/checkins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workedOn: String(form.get("workedOn") || ""),
          minutes: Number(form.get("minutes") || 0),
          learned: String(form.get("learned") || "") || undefined,
          blockers: String(form.get("blockers") || "") || undefined,
          tomorrow: String(form.get("tomorrow") || "") || undefined,
          shared: form.get("shared") === "on",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "We couldn't save your check-in. Try again.");
        return;
      }
      router.refresh();
    } catch {
      setError("We couldn't save your check-in. Your previous data is safe — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card mt-6 flex flex-col gap-4 p-6">
      <div>
        <label className="label" htmlFor="workedOn">
          What did you work on today? *
        </label>
        <textarea
          id="workedOn"
          name="workedOn"
          className="textarea"
          rows={2}
          placeholder="e.g. Java Collections deep-dive + solved 3 HashMap problems"
          required
        />
      </div>
      <div>
        <label className="label" htmlFor="minutes">
          How many minutes? *
        </label>
        <input
          id="minutes"
          name="minutes"
          type="number"
          min={1}
          max={1440}
          className="input"
          placeholder="90"
          required
        />
      </div>
      <div>
        <label className="label" htmlFor="learned">
          What did you learn?
        </label>
        <textarea id="learned" name="learned" className="textarea" rows={2} />
      </div>
      <div>
        <label className="label" htmlFor="blockers">
          What blocked you?
        </label>
        <input id="blockers" name="blockers" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="tomorrow">
          What will you do tomorrow?
        </label>
        <input id="tomorrow" name="tomorrow" className="input" />
      </div>
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" name="shared" defaultChecked className="accent-[var(--accent)]" />
        Share with my workspace
      </label>

      {error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? "Saving…" : "Check in"}
      </button>
    </form>
  );
}
