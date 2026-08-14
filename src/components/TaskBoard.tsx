"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/ui";

export interface PlainTask {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate: string;
  skill: string;
  tags: string[];
  proofs: { type: string; url: string; note: string }[];
}

const STATUS_ORDER = ["TODO", "IN_PROGRESS", "BLOCKED", "DONE"] as const;
const STATUS_LABEL: Record<string, string> = {
  TODO: "To do",
  IN_PROGRESS: "In progress",
  BLOCKED: "Blocked",
  DONE: "Done",
};

const PROOF_TYPES = [
  ["GITHUB_COMMIT", "GitHub commit"],
  ["GITHUB_PR", "Pull request"],
  ["REPOSITORY", "Repository"],
  ["ARTICLE", "Article"],
  ["NOTES", "Notes"],
  ["DEMO", "Demo"],
  ["CERTIFICATE", "Certificate"],
  ["OTHER", "Other"],
] as const;

export default function TaskBoard({ initialTasks }: { initialTasks: PlainTask[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(initialTasks.length === 0);
  const [filter, setFilter] = useState<string>("OPEN");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [proofFor, setProofFor] = useState<string | null>(null);

  const visible = initialTasks.filter((t) =>
    filter === "OPEN" ? t.status !== "DONE" : filter === "ALL" ? true : t.status === filter
  );

  async function api(path: string, method: string, body?: unknown) {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setError("Couldn't reach the server. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function createTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const form = new FormData(el);
    const ok = await api("/api/tasks", "POST", {
      title: String(form.get("title") || ""),
      description: String(form.get("description") || "") || undefined,
      priority: String(form.get("priority") || "MEDIUM"),
      dueDate: String(form.get("dueDate") || ""),
      skill: String(form.get("skill") || "") || undefined,
      tags: [],
    });
    if (ok) el.reset();
  }

  async function addProof(e: React.FormEvent<HTMLFormElement>, taskId: string) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const ok = await api(`/api/tasks/${taskId}`, "PATCH", {
      addProof: {
        type: String(form.get("type") || "OTHER"),
        url: String(form.get("url") || "") || undefined,
        note: String(form.get("note") || "") || undefined,
      },
    });
    if (ok) setProofFor(null);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Tasks</h1>
        <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Close" : "New task"}
        </button>
      </header>

      {showForm && (
        <form onSubmit={createTask} className="card mb-6 flex flex-col gap-4 p-5">
          <div>
            <label className="label" htmlFor="t-title">
              What do you want to get done?
            </label>
            <input
              id="t-title"
              name="title"
              className="input"
              placeholder="e.g. Build a REST API with Express"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="t-desc">
              Details <span className="text-faint">(optional)</span>
            </label>
            <textarea id="t-desc" name="description" className="textarea" rows={2} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="t-priority">
                Priority
              </label>
              <select id="t-priority" name="priority" className="select" defaultValue="MEDIUM">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="t-due">
                Due date
              </label>
              <input id="t-due" name="dueDate" type="date" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="t-skill">
                Skill
              </label>
              <input id="t-skill" name="skill" className="input" placeholder="e.g. Node.js" />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? "Adding…" : "Add task"}
            </button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter tasks">
        {["OPEN", "TODO", "IN_PROGRESS", "BLOCKED", "DONE", "ALL"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            role="tab"
            aria-selected={filter === f}
            className={`chip ${filter === f ? "chip-accent" : "chip-neutral"} cursor-pointer`}
          >
            {f === "OPEN" ? "Open" : f === "ALL" ? "All" : STATUS_LABEL[f]}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="Your learning board is empty"
          message="Create your first task and let's build momentum — what's the one thing that moves you forward today?"
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((t) => (
            <li key={t.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm font-medium ${
                      t.status === "DONE" ? "text-faint line-through" : ""
                    }`}
                  >
                    {t.title}
                  </div>
                  {t.description && <p className="mt-1 text-sm text-muted">{t.description}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`chip ${
                        t.priority === "HIGH"
                          ? "chip-danger"
                          : t.priority === "MEDIUM"
                            ? "chip-warning"
                            : "chip-neutral"
                      }`}
                    >
                      {t.priority.toLowerCase()}
                    </span>
                    {t.skill && <span className="chip chip-neutral">{t.skill}</span>}
                    {t.dueDate && <span className="text-faint">due {t.dueDate}</span>}
                    {t.proofs.length > 0 && (
                      <span className="chip chip-success">
                        {t.proofs.length} proof{t.proofs.length > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  {t.proofs.length > 0 && (
                    <ul className="mt-2 flex flex-col gap-1">
                      {t.proofs.map((p, i) => (
                        <li key={i} className="text-xs text-muted">
                          <span className="font-mono text-faint">
                            {p.type.replaceAll("_", " ").toLowerCase()}
                          </span>{" "}
                          {p.url ? (
                            <a
                              href={p.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-accent-strong hover:underline"
                            >
                              {p.url}
                            </a>
                          ) : (
                            p.note
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <label className="sr-only" htmlFor={`status-${t.id}`}>
                    Status for {t.title}
                  </label>
                  <select
                    id={`status-${t.id}`}
                    className="select !w-auto text-xs"
                    value={t.status}
                    disabled={busy}
                    onChange={(e) => api(`/api/tasks/${t.id}`, "PATCH", { status: e.target.value })}
                  >
                    {STATUS_ORDER.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn btn-ghost px-3 text-xs"
                    onClick={() => setProofFor(proofFor === t.id ? null : t.id)}
                  >
                    + Proof
                  </button>
                  <button
                    className="btn btn-danger px-3 text-xs"
                    disabled={busy}
                    onClick={() => {
                      if (confirm("Delete this task? This can't be undone.")) {
                        api(`/api/tasks/${t.id}`, "DELETE");
                      }
                    }}
                    aria-label={`Delete task ${t.title}`}
                  >
                    Delete
                  </button>
                </div>
              </div>

              {proofFor === t.id && (
                <form
                  onSubmit={(e) => addProof(e, t.id)}
                  className="mt-3 flex flex-col gap-3 rounded-lg border border-border bg-bg-subtle p-3 sm:flex-row sm:items-end"
                >
                  <div className="sm:w-40">
                    <label className="label" htmlFor={`p-type-${t.id}`}>
                      Proof type
                    </label>
                    <select id={`p-type-${t.id}`} name="type" className="select">
                      {PROOF_TYPES.map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="label" htmlFor={`p-url-${t.id}`}>
                      URL or note
                    </label>
                    <input
                      id={`p-url-${t.id}`}
                      name="url"
                      className="input"
                      placeholder="https://github.com/you/repo/pull/42"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={busy}>
                    Attach
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
