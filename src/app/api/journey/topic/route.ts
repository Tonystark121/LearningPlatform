import { z } from "zod";
import { ApiError, handleApi, parseBody, requireUser } from "@/lib/api";
import { XP } from "@/lib/levels";
import { awardXp, getMyMembership, recordActivity } from "@/lib/service";
import { Journey } from "@/models";

const schema = z.object({
  phaseId: z.string().min(1),
  topicId: z.string().min(1),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]),
});

export async function PATCH(req: Request) {
  return handleApi(async () => {
    const session = await requireUser();
    const body = parseBody(schema, await req.json());

    const journey = await Journey.findOne({ userId: session.userId });
    if (!journey) throw new ApiError("No learning journey found. Complete onboarding first.", 404);

    const phase = journey.phases.find((p) => String(p._id) === body.phaseId);
    const topic = phase?.topics.find((t) => String(t._id) === body.topicId);
    if (!phase || !topic) throw new ApiError("That topic no longer exists.", 404);

    const wasDone = topic.status === "DONE";
    topic.status = body.status;
    topic.completedAt = body.status === "DONE" ? new Date() : undefined;
    await journey.save();

    if (body.status === "DONE" && !wasDone) {
      const membership = await getMyMembership(session.userId);
      await awardXp(session.userId, XP.TOPIC_COMPLETED);
      await recordActivity({
        userId: session.userId,
        workspaceId: membership?.workspace._id,
        type: "TOPIC_COMPLETED",
        message: `${session.name} completed “${topic.title}”`,
      });
      const phaseDone = phase.topics.every((t) => t.status === "DONE");
      if (phaseDone) {
        await awardXp(session.userId, XP.PHASE_COMPLETED);
        await recordActivity({
          userId: session.userId,
          workspaceId: membership?.workspace._id,
          type: "PHASE_COMPLETED",
          message: `${session.name} finished the “${phase.title}” phase 🎉`,
        });
      }
    }

    return { ok: true };
  });
}
