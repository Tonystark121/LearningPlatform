import { z } from "zod";
import { ApiError, handleApi, parseBody, requireUser } from "@/lib/api";
import { getMyMembership, makeInviteCode, recordActivity } from "@/lib/service";
import { Workspace, WorkspaceMember } from "@/models";

const createSchema = z.object({
  name: z.string().min(2, "Workspace name is too short").max(60),
  description: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  return handleApi(async () => {
    const session = await requireUser();
    const body = parseBody(createSchema, await req.json());

    const existing = await getMyMembership(session.userId);
    if (existing) throw new ApiError("You're already in a workspace. Leave it before creating a new one.", 409);

    const workspace = await Workspace.create({
      name: body.name,
      description: body.description,
      inviteCode: makeInviteCode(),
      ownerId: session.userId,
    });
    await WorkspaceMember.create({
      workspaceId: workspace._id,
      userId: session.userId,
      role: "OWNER",
    });
    await recordActivity({
      userId: session.userId,
      workspaceId: workspace._id,
      type: "MEMBER_JOINED",
      message: `${session.name} created the workspace “${workspace.name}”`,
    });
    return { ok: true, inviteCode: workspace.inviteCode };
  });
}
