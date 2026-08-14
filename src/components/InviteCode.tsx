"use client";

import { useState } from "react";

export default function InviteCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable — the code is visible to copy manually.
    }
  }

  return (
    <button
      onClick={copy}
      className="card flex items-center gap-3 px-4 py-2.5 transition-colors hover:border-border-strong"
      title="Copy invite code"
    >
      <div className="text-left">
        <div className="text-xs text-faint">Invite code</div>
        <div className="font-mono text-sm font-bold tracking-widest">{code}</div>
      </div>
      <span className="text-xs text-accent-strong">{copied ? "Copied ✓" : "Copy"}</span>
    </button>
  );
}
