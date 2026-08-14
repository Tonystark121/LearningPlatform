import React from "react";

/**
 * Minimal, safe rendering for discussion bodies: fenced code blocks,
 * inline code, and paragraphs. No raw HTML is ever injected.
 */
export default function Markdownish({ text }: { text: string }) {
  const blocks = text.split(/```/);
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((block, i) =>
        i % 2 === 1 ? (
          <pre
            key={i}
            className="overflow-x-auto rounded-lg border border-border bg-bg-subtle p-3 font-mono text-xs leading-relaxed"
          >
            <code>{block.replace(/^[a-zA-Z0-9+#-]*\n/, "")}</code>
          </pre>
        ) : (
          block
            .split(/\n{2,}/)
            .filter((p) => p.trim())
            .map((para, j) => (
              <p key={`${i}-${j}`} className="whitespace-pre-wrap text-sm leading-relaxed">
                {renderInline(para)}
              </p>
            ))
        )
      )}
    </div>
  );
}

function renderInline(text: string): React.ReactNode[] {
  return text.split(/(`[^`]+`)/).map((part, i) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code
        key={i}
        className="rounded bg-surface-raised px-1.5 py-0.5 font-mono text-[0.85em] text-accent-strong"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}
