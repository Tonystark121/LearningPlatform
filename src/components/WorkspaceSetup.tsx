"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function WorkspaceSetup() {
  const router = useRouter();
  const [mode, setMode] = useState<"create" | "join">("create");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch(mode === "create" ? "/api/workspace" : "/api/workspace/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "create"
            ? {
                name: String(form.get("name") || ""),
                description: String(form.get("description") || "") || undefined,
              }
            : { inviteCode: String(form.get("inviteCode") || "") }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Try again.");
        return;
      }
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold">Your workspace</h1>
      <p className="mt-1 text-sm text-muted">
        A workspace is your group&apos;s shared home — activity, discussions, resources and
        accountability together.
      </p>

      <div className="mt-6 flex gap-2" role="tablist" aria-label="Create or join">
        <button
          role="tab"
          aria-selected={mode === "create"}
          className={`btn flex-1 ${mode === "create" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setMode("create")}
        >
          Create new
        </button>
        <button
          role="tab"
          aria-selected={mode === "join"}
          className={`btn flex-1 ${mode === "join" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setMode("join")}
        >
          Join with code
        </button>
      </div>

      <form onSubmit={onSubmit} className="card mt-4 flex flex-col gap-4 p-5">
        {mode === "create" ? (
          <>
            <div>
              <label className="label" htmlFor="w-name">
                Workspace name
              </label>
              <input
                id="w-name"
                name="name"
                className="input"
                placeholder="e.g. DevSwitch Squad"
                required
                minLength={2}
              />
            </div>
            <div>
              <label className="label" htmlFor="w-desc">
                Description <span className="text-faint">(optional)</span>
              </label>
              <input
                id="w-desc"
                name="description"
                className="input"
                placeholder="What is this group about?"
              />
            </div>
          </>
        ) : (
          <div>
            <label className="label" htmlFor="w-code">
              Invite code
            </label>
            <input
              id="w-code"
              name="inviteCode"
              className="input font-mono uppercase"
              placeholder="e.g. 7KQPX2MN"
              required
            />
            <p className="mt-1 text-xs text-faint">
              Ask the workspace owner for the code on their Workspace page.
            </p>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Working…" : mode === "create" ? "Create workspace" : "Join workspace"}
        </button>
      </form>
    </div>
  );
}
