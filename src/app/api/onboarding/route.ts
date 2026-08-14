import { z } from "zod";
import { handleApi, parseBody, requireUser } from "@/lib/api";
import { generateJourneyPhases } from "@/lib/journeyTemplates";
import { recordActivity } from "@/lib/service";
import { Journey, User } from "@/models";

const schema = z.object({
  currentRole: z.string().min(1).max(80),
  targetRole: z.string().min(1).max(80),
  experienceYears: z.number().min(0).max(50).optional(),
  technologies: z.array(z.string().max(40)).max(30).default([]),
  targetSkills: z.array(z.string().max(40)).max(30).default([]),
  githubUsername: z.string().max(60).optional(),
  linkedinUrl: z.string().max(200).optional(),
  timezone: z.string().max(60).optional(),
  weeklyHours: z.number().min(1).max(80).default(10),
  preferredDays: z.array(z.string()).max(7).default([]),
  studyTime: z.string().max(40).optional(),
});

export async function POST(req: Request) {
  return handleApi(async () => {
    const session = await requireUser();
    const body = parseBody(schema, await req.json());

    await User.updateOne(
      { _id: session.userId },
      {
        $set: {
          currentRole: body.currentRole,
          targetRole: body.targetRole,
          experienceYears: body.experienceYears,
          technologies: body.technologies,
          targetSkills: body.targetSkills,
          githubUsername: body.githubUsername,
          linkedinUrl: body.linkedinUrl,
          timezone: body.timezone,
          weeklyHours: body.weeklyHours,
          preferredDays: body.preferredDays,
          studyTime: body.studyTime,
          onboarded: true,
        },
      }
    );

    // Generate the learning journey unless one already exists
    const existing = await Journey.findOne({ userId: session.userId }).lean();
    if (!existing) {
      const phases = generateJourneyPhases(body.targetRole, body.targetSkills);
      await Journey.create({
        userId: session.userId,
        title: `${body.currentRole} → ${body.targetRole}`,
        currentRole: body.currentRole,
        targetRole: body.targetRole,
        phases,
      });
      await recordActivity({
        userId: session.userId,
        type: "JOURNEY_CREATED",
        message: `${session.name} started their journey to ${body.targetRole}`,
      });
    }

    return { ok: true };
  });
}
