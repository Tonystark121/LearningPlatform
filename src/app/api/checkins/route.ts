import { z } from "zod";
import { ApiError, handleApi, parseBody, requireUser } from "@/lib/api";
import { todayStr } from "@/lib/dates";
import { XP } from "@/lib/levels";
import {
  applyCheckInToStreak,
  awardXp,
  getMyMembership,
  recordActivity,
} from "@/lib/service";
import { CheckIn } from "@/models";

const schema = z.object({
  workedOn: z.string().min(1, "Tell us what you worked on").max(2000),
  minutes: z.number().min(1, "Log at least a minute").max(1440),
  learned: z.string().max(2000).optional(),
  blockers: z.string().max(2000).optional(),
  tomorrow: z.string().max(2000).optional(),
  shared: z.boolean().default(true),
});

export async function POST(req: Request) {
  return handleApi(async () => {
    const session = await requireUser();
    const body = parseBody(schema, await req.json());
    const date = todayStr();

    const existing = await CheckIn.findOne({ userId: session.userId, date }).lean();
    if (existing) throw new ApiError("You already checked in today — nice consistency!", 409);

    const membership = await getMyMembership(session.userId);
    await CheckIn.create({
      userId: session.userId,
      workspaceId: membership?.workspace._id,
      date,
      workedOn: body.workedOn,
      minutes: body.minutes,
      learned: body.learned,
      blockers: body.blockers,
      tomorrow: body.tomorrow,
      shared: body.shared,
    });

    await applyCheckInToStreak(session.userId, date);
    await awardXp(session.userId, XP.CHECKIN);
    if (body.shared) {
      await recordActivity({
        userId: session.userId,
        workspaceId: membership?.workspace._id,
        type: "CHECKIN",
        message: `${session.name} checked in: ${body.workedOn.slice(0, 80)}${body.workedOn.length > 80 ? "…" : ""}`,
      });
    }

    return { ok: true };
  });
}
