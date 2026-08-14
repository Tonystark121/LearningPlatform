import React from "react";

export function ProgressBar({ pct, className }: { pct: number; className?: string }) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div
      className={`progress-track ${className ?? ""}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="progress-fill" style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <div className="card p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-faint">{label}</div>
      <div className="mt-1 text-2xl font-bold text-text">{value}</div>
      {sub ? <div className="mt-1 text-xs text-muted">{sub}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
      <div className="text-base font-semibold text-text">{title}</div>
      <p className="max-w-sm text-sm text-muted">{message}</p>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

const AVATAR_COLORS = [
  "#6e7bf2",
  "#3fb970",
  "#d9a53f",
  "#e5604f",
  "#4fb6d9",
  "#b06ee5",
  "#e567a8",
];

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const color = AVATAR_COLORS[hash % AVATAR_COLORS.length];
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, background: color, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}

export const CATEGORY_LABELS: Record<string, string> = {
  QUESTION: "Question",
  IDEA: "Idea",
  RESOURCE: "Resource",
  CAREER: "Career",
  ARCHITECTURE: "Architecture",
  HELP_WANTED: "Help wanted",
  ANNOUNCEMENT: "Announcement",
  ARTICLE: "Article",
  VIDEO: "Video",
  COURSE: "Course",
  DOCS: "Docs",
  BOOK: "Book",
  REPO: "Repository",
  CHEATSHEET: "Cheatsheet",
  OTHER: "Other",
};
