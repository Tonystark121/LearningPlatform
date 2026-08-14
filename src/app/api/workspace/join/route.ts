import { z } from "zod";
import { ApiError, handleApi, parseBody, requireUser } from "@/lib/api";
import { getMyMembership, recordActivity } from "@/lib/service";
import { Workspace, WorkspaceMember } from "@/models";

const schema = z.object({
  inviteCode: z.string().min(4, "Enter the invite code").max(20),
});

export async function POST(req: Request) {
  return handleApi(async () => {
    const session = await requireUser();
    const body = parseBody(schema, await req.json());

    const existing = await getMyMembership(session.userId);
    if (existing) throw new ApiError("You're already in a workspace.", 409);

    const workspace = await Workspace.findOne({
      inviteCode: body.inviteCode.toUpperCase().trim(),
    });
    if (!workspace) throw new ApiError("That invite code doesn't match any workspace.", 404);

    await WorkspaceMember.create({
      workspaceId: workspace._id,
      userId: session.userId,
      role: "MEMBER",
    });
    await recordActivity({
      userId: session.userId,
      workspaceId: workspace._id,
      type: "MEMBER_JOINED",
      message: `${session.name} joined the workspace 👋`,
    });
    return { ok: true, name: workspace.name };
  });
}
