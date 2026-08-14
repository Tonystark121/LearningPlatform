import { z } from "zod";
import { ApiError, handleApi, parseBody, requireUser } from "@/lib/api";
import { XP } from "@/lib/levels";
import { awardXp, getMyMembership, recordActivity } from "@/lib/service";
import { Discussion } from "@/models";

const createSchema = z.object({
  category: z.enum([
    "QUESTION",
    "IDEA",
    "RESOURCE",
    "CAREER",
    "ARCHITECTURE",
    "HELP_WANTED",
    "ANNOUNCEMENT",
  ]),
  title: z.string().min(4, "Give it a clearer title").max(200),
  body: z.string().min(1, "Write something first").max(20000),
  tags: z.array(z.string().max(30)).max(8).default([]),
});

export async function POST(req: Request) {
  return handleApi(async () => {
    const session = await requireUser();
    const membership = await getMyMembership(session.userId);
    if (!membership) throw new ApiError("Join or create a workspace to start discussions.", 400);
    const body = parseBody(createSchema, await req.json());

    const discussion = await Discussion.create({
      workspaceId: membership.workspace._id,
      authorId: session.userId,
      category: body.category,
      title: body.title,
      body: body.body,
      tags: body.tags,
    });
    await awardXp(session.userId, XP.DISCUSSION_CREATED);
    await recordActivity({
      userId: session.userId,
      workspaceId: membership.workspace._id,
      type: "DISCUSSION_CREATED",
      message: `${session.name} opened a discussion: “${body.title}”`,
    });
    return { ok: true, id: String(discussion._id) };
  });
}
