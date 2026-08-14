import Link from "next/link";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { timeAgo } from "@/lib/dates";
import { getMyMembership } from "@/lib/service";
import { Discussion, User } from "@/models";
import { Avatar, CATEGORY_LABELS, EmptyState } from "@/components/ui";

export const metadata = { title: "Discussions" };
export const dynamic = "force-dynamic";

const CATEGORY_CHIP: Record<string, string> = {
  QUESTION: "chip-accent",
  IDEA: "chip-warning",
  RESOURCE: "chip-success",
  CAREER: "chip-neutral",
  ARCHITECTURE: "chip-neutral",
  HELP_WANTED: "chip-danger",
  ANNOUNCEMENT: "chip-accent",
};

export default async function DiscussionsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const session = (await getSession())!;
  await dbConnect();
  const membership = await getMyMembership(session.userId);

  if (!membership) {
    return (
      <EmptyState
        title="Discussions live in a workspace"
        message="Create or join a workspace first — then start the first conversation."
        action={
          <Link href="/workspace" className="btn btn-primary">
            Set up workspace
          </Link>
        }
      />
    );
  }

  const { category } = await searchParams;
  const filter: Record<string, unknown> = { workspaceId: membership.workspace._id };
  if (category && category in CATEGORY_LABELS) filter.category = category;

  const discussions = await Discussion.find(filter)
    .sort({ pinned: -1, updatedAt: -1 })
    .limit(50)
    .lean();

  const authorIds = [...new Set(discussions.map((d) => String(d.authorId)))];
  const authors = await User.find({ _id: { $in: authorIds } })
    .select("name")
    .lean();
  const nameById = new Map(authors.map((a) => [String(a._id), a.name]));

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Discussions</h1>
        <Link href="/discussions/new" className="btn btn-primary">
          New discussion
        </Link>
      </header>

      <nav className="mb-4 flex flex-wrap gap-2" aria-label="Filter by category">
        <Link
          href="/discussions"
          className={`chip ${!category ? "chip-accent" : "chip-neutral"}`}
        >
          All
        </Link>
        {Object.entries(CATEGORY_LABELS)
          .slice(0, 7)
          .map(([key, label]) => (
            <Link
              key={key}
              href={`/discussions?category=${key}`}
              className={`chip ${category === key ? "chip-accent" : "chip-neutral"}`}
            >
              {label}
            </Link>
          ))}
      </nav>

      {discussions.length === 0 ? (
        <EmptyState
          title="Start the first conversation"
          message="Ask a question, share an idea, or post a resource — someone in your group probably has the answer."
          action={
            <Link href="/discussions/new" className="btn btn-primary">
              New discussion
            </Link>
          }
        />
      ) : (
        <ul className="card divide-y divide-border">
          {discussions.map((d) => (
            <li key={String(d._id)}>
              <Link
                href={`/discussions/${d._id}`}
                className="flex items-start gap-3 px-4 py-4 transition-colors hover:bg-surface-raised"
              >
                <Avatar name={nameById.get(String(d.authorId)) ?? "?"} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {d.pinned && <span aria-label="Pinned">📌</span>}
                    <span className="truncate text-sm font-medium">{d.title}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-faint">
                    <span className={`chip ${CATEGORY_CHIP[d.category] ?? "chip-neutral"}`}>
                      {CATEGORY_LABELS[d.category]}
                    </span>
                    {d.category === "QUESTION" && (
                      <span className={`chip ${d.answered ? "chip-success" : "chip-warning"}`}>
                        {d.answered ? "Answered" : "Unanswered"}
                      </span>
                    )}
                    <span>{nameById.get(String(d.authorId)) ?? "Someone"}</span>
                    <span aria-hidden>·</span>
                    <span>{timeAgo(d.updatedAt)}</span>
                    <span aria-hidden>·</span>
                    <span>
                      {d.replies.length} repl{d.replies.length === 1 ? "y" : "ies"}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
