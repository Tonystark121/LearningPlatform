import { z } from "zod";
import { ApiError, handleApi, parseBody, requireUser } from "@/lib/api";
import { XP } from "@/lib/levels";
import { awardXp, getMyMembership, recordActivity } from "@/lib/service";
import { Discussion } from "@/models";

type Params = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  reply: z.string().min(1, "Write a reply first").max(20000).optional(),
  markAnswerReplyId: z.string().optional(),
  pinned: z.boolean().optional(),
});

export async function PATCH(req: Request, { params }: Params) {
  return handleApi(async () => {
    const session = await requireUser();
    const membership = await getMyMembership(session.userId);
    if (!membership) throw new ApiError("Join a workspace first.", 400);
    const { id } = await params;
    const body = parseBody(patchSchema, await req.json());

    const discussion = await Discussion.findOne({
      _id: id,
      workspaceId: membership.workspace._id,
    });
    if (!discussion) throw new ApiError("Discussion not found.", 404);

    if (body.reply) {
      discussion.replies.push({
        authorId: session.userId,
        body: body.reply,
        isAnswer: false,
        createdAt: new Date(),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);
      await awardXp(session.userId, XP.REPLY_CREATED);
      await recordActivity({
        userId: session.userId,
        workspaceId: membership.workspace._id,
        type: "REPLY_CREATED",
        message: `${session.name} replied to “${discussion.title}”`,
      });
    }

    if (body.markAnswerReplyId) {
      const isAuthor = String(discussion.authorId) === session.userId;
      const canModerate = ["OWNER", "ADMIN", "MENTOR"].includes(membership.membership.role);
      if (!isAuthor && !canModerate)
        throw new ApiError("Only the author or a mentor can accept an answer.", 403);
      for (const r of discussion.replies) {
        r.isAnswer = String(r._id) === body.markAnswerReplyId;
      }
      discussion.answered = true;
    }

    if (body.pinned !== undefined) {
      const canModerate = ["OWNER", "ADMIN", "MENTOR"].includes(membership.membership.role);
      if (!canModerate) throw new ApiError("Only admins can pin discussions.", 403);
      discussion.pinned = body.pinned;
    }

    await discussion.save();
    return { ok: true };
  });
}
