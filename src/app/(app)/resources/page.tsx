import Link from "next/link";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { timeAgo } from "@/lib/dates";
import { getMyMembership } from "@/lib/service";
import { Resource, User } from "@/models";
import { CATEGORY_LABELS, EmptyState } from "@/components/ui";
import ResourceForm from "@/components/ResourceForm";
import BookmarkButton from "@/components/BookmarkButton";

export const metadata = { title: "Knowledge Hub" };
export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  const session = (await getSession())!;
  await dbConnect();
  const membership = await getMyMembership(session.userId);

  if (!membership) {
    return (
      <EmptyState
        title="The knowledge hub lives in a workspace"
        message="Create or join a workspace, then share the best resource you've found this week."
        action={
          <Link href="/workspace" className="btn btn-primary">
            Set up workspace
          </Link>
        }
      />
    );
  }

  const resources = await Resource.find({ workspaceId: membership.workspace._id })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  const submitterIds = [...new Set(resources.map((r) => String(r.submittedById)))];
  const users = await User.find({ _id: { $in: submitterIds } })
    .select("name")
    .lean();
  const nameById = new Map(users.map((u) => [String(u._id), u.name]));

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Knowledge Hub</h1>
        <p className="mt-1 text-sm text-muted">
          The best links your group has found — articles, courses, repos and more.
        </p>
      </header>

      <ResourceForm />

      {resources.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Nothing here yet"
            message="Share the best resource you've found this week — your future selves will thank you."
          />
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {resources.map((r) => {
            const bookmarked = r.bookmarkedBy.some((b) => String(b) === session.userId);
            return (
              <li key={String(r._id)} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-accent-strong hover:underline"
                    >
                      {r.title} ↗
                    </a>
                    {r.description && (
                      <p className="mt-1 text-sm text-muted">{r.description}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-faint">
                      <span className="chip chip-neutral">{CATEGORY_LABELS[r.category]}</span>
                      {r.difficulty && (
                        <span className="chip chip-neutral">{r.difficulty.toLowerCase()}</span>
                      )}
                      {r.technologies.map((t) => (
                        <span key={t} className="chip chip-accent">
                          {t}
                        </span>
                      ))}
                      <span>
                        by {nameById.get(String(r.submittedById)) ?? "Someone"} ·{" "}
                        {timeAgo(r.createdAt)}
                      </span>
                    </div>
                  </div>
                  <BookmarkButton
                    resourceId={String(r._id)}
                    bookmarked={bookmarked}
                    count={r.bookmarkedBy.length}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
