import { z } from "zod";
import { ApiError, handleApi, parseBody, requireUser } from "@/lib/api";
import { XP } from "@/lib/levels";
import { awardXp, getMyMembership, recordActivity } from "@/lib/service";
import { Resource } from "@/models";

const createSchema = z.object({
  title: z.string().min(2, "Give the resource a title").max(200),
  url: z.string().url("Enter a valid URL (https://…)").max(500),
  description: z.string().max(1000).optional(),
  category: z.enum(["ARTICLE", "VIDEO", "COURSE", "DOCS", "BOOK", "REPO", "CHEATSHEET", "OTHER"]),
  technologies: z.array(z.string().max(40)).max(10).default([]),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
});

export async function POST(req: Request) {
  return handleApi(async () => {
    const session = await requireUser();
    const membership = await getMyMembership(session.userId);
    if (!membership) throw new ApiError("Join or create a workspace to share resources.", 400);
    const body = parseBody(createSchema, await req.json());

    await Resource.create({
      workspaceId: membership.workspace._id,
      submittedById: session.userId,
      ...body,
    });
    await awardXp(session.userId, XP.RESOURCE_SHARED);
    await recordActivity({
      userId: session.userId,
      workspaceId: membership.workspace._id,
      type: "RESOURCE_SHARED",
      message: `${session.name} shared “${body.title}”`,
    });
    return { ok: true };
  });
}
