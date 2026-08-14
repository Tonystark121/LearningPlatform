import { z } from "zod";
import { ApiError, handleApi, parseBody, requireUser } from "@/lib/api";
import { XP } from "@/lib/levels";
import { awardXp, getMyMembership, recordActivity } from "@/lib/service";
import { Task } from "@/models";

const patchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(4000).optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "BLOCKED", "DONE"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  estimatedMinutes: z.number().min(0).max(6000).optional(),
  skill: z.string().max(60).optional(),
  tags: z.array(z.string().max(30)).max(10).optional(),
  addProof: z
    .object({
      type: z.enum([
        "GITHUB_COMMIT",
        "GITHUB_PR",
        "REPOSITORY",
        "ARTICLE",
        "NOTES",
        "DEMO",
        "CERTIFICATE",
        "OTHER",
      ]),
      url: z.string().max(500).optional(),
      note: z.string().max(1000).optional(),
    })
    .optional(),
});

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  return handleApi(async () => {
    const session = await requireUser();
    const { id } = await params;
    const body = parseBody(patchSchema, await req.json());

    const task = await Task.findOne({ _id: id, userId: session.userId });
    if (!task) throw new ApiError("Task not found.", 404);

    const wasDone = task.status === "DONE";

    if (body.title !== undefined) task.title = body.title;
    if (body.description !== undefined) task.description = body.description;
    if (body.priority !== undefined) task.priority = body.priority;
    if (body.dueDate !== undefined) task.dueDate = body.dueDate || undefined;
    if (body.estimatedMinutes !== undefined) task.estimatedMinutes = body.estimatedMinutes;
    if (body.skill !== undefined) task.skill = body.skill;
    if (body.tags !== undefined) task.tags = body.tags;
    if (body.addProof) {
      task.proofs.push({ ...body.addProof, addedAt: new Date() });
    }
    if (body.status !== undefined) {
      task.status = body.status;
      task.completedAt = body.status === "DONE" ? new Date() : undefined;
    }
    await task.save();

    if (body.status === "DONE" && !wasDone) {
      const membership = await getMyMembership(session.userId);
      await awardXp(session.userId, XP.TASK_COMPLETED);
      await recordActivity({
        userId: session.userId,
        workspaceId: membership?.workspace._id,
        type: "TASK_COMPLETED",
        message: `${session.name} completed “${task.title}”`,
      });
    }

    return { ok: true };
  });
}

export async function DELETE(req: Request, { params }: Params) {
  return handleApi(async () => {
    const session = await requireUser();
    const { id } = await params;
    const res = await Task.deleteOne({ _id: id, userId: session.userId });
    if (!res.deletedCount) throw new ApiError("Task not found.", 404);
    return { ok: true };
  });
}
