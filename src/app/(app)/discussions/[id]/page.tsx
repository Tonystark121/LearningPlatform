import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { timeAgo } from "@/lib/dates";
import { getMyMembership } from "@/lib/service";
import { Discussion, User } from "@/models";
import { Avatar, CATEGORY_LABELS } from "@/components/ui";
import Markdownish from "@/components/Markdownish";
import ReplyForm from "@/components/ReplyForm";

export const metadata = { title: "Discussion" };
export const dynamic = "force-dynamic";

export default async function DiscussionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = (await getSession())!;
  await dbConnect();
  const membership = await getMyMembership(session.userId);
  if (!membership) notFound();

  const { id } = await params;
  let discussion;
  try {
    discussion = await Discussion.findOne({
      _id: id,
      workspaceId: membership.workspace._id,
    }).lean();
  } catch {
    notFound();
  }
  if (!discussion) notFound();

  const userIds = [
    String(discussion.authorId),
    ...discussion.replies.map((r) => String(r.authorId)),
  ];
  const users = await User.find({ _id: { $in: [...new Set(userIds)] } })
    .select("name")
    .lean();
  const nameById = new Map(users.map((u) => [String(u._id), u.name]));

  const isAuthor = String(discussion.authorId) === session.userId;
  const canModerate = ["OWNER", "ADMIN", "MENTOR"].includes(membership.membership.role);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/discussions" className="text-sm text-accent-strong hover:underline">
        ← All discussions
      </Link>

      <article className="card mt-4 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip chip-accent">{CATEGORY_LABELS[discussion.category]}</span>
          {discussion.category === "QUESTION" && (
            <span className={`chip ${discussion.answered ? "chip-success" : "chip-warning"}`}>
              {discussion.answered ? "Answered" : "Unanswered"}
            </span>
          )}
          {discussion.pinned && <span aria-label="Pinned">📌</span>}
          {discussion.tags.map((t) => (
            <span key={t} className="chip chip-neutral">
              #{t}
            </span>
          ))}
        </div>
        <h1 className="mt-3 text-xl font-bold">{discussion.title}</h1>
        <div className="mt-2 flex items-center gap-2 text-xs text-faint">
          <Avatar name={nameById.get(String(discussion.authorId)) ?? "?"} size={20} />
          <span>{nameById.get(String(discussion.authorId)) ?? "Someone"}</span>
          <span aria-hidden>·</span>
          <span>{timeAgo(discussion.createdAt)}</span>
        </div>
        <div className="mt-4">
          <Markdownish text={discussion.body} />
        </div>
      </article>

      <h2 className="mb-3 mt-8 text-base font-semibold">
        {discussion.replies.length} repl{discussion.replies.length === 1 ? "y" : "ies"}
      </h2>

      <ul className="flex flex-col gap-3">
        {discussion.replies.map((r) => (
          <li
            key={String(r._id)}
            className={`card p-4 ${r.isAnswer ? "border-success" : ""}`}
          >
            <div className="flex items-center gap-2 text-xs text-faint">
              <Avatar name={nameById.get(String(r.authorId)) ?? "?"} size={20} />
              <span>{nameById.get(String(r.authorId)) ?? "Someone"}</span>
              <span aria-hidden>·</span>
              <span>{timeAgo(r.createdAt)}</span>
              {r.isAnswer && <span className="chip chip-success">Accepted answer ✓</span>}
            </div>
            <div className="mt-3">
              <Markdownish text={r.body} />
            </div>
            {(isAuthor || canModerate) &&
              discussion.category === "QUESTION" &&
              !r.isAnswer && (
                <ReplyForm
                  discussionId={String(discussion._id)}
                  markAnswerId={String(r._id)}
                />
              )}
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <ReplyForm discussionId={String(discussion._id)} />
      </div>
    </div>
  );
}
