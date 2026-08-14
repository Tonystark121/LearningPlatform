import { z } from "zod";
import { handleApi, parseBody, requireUser } from "@/lib/api";
import { Task } from "@/models";

const createSchema = z.object({
  title: z.string().min(1, "Give the task a title").max(200),
  description: z.string().max(4000).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  estimatedMinutes: z.number().min(0).max(6000).optional(),
  skill: z.string().max(60).optional(),
  tags: z.array(z.string().max(30)).max(10).default([]),
});

export async function POST(req: Request) {
  return handleApi(async () => {
    const session = await requireUser();
    const body = parseBody(createSchema, await req.json());
    const task = await Task.create({
      userId: session.userId,
      title: body.title,
      description: body.description,
      priority: body.priority,
      dueDate: body.dueDate || undefined,
      estimatedMinutes: body.estimatedMinutes,
      skill: body.skill,
      tags: body.tags,
    });
    return { ok: true, id: String(task._id) };
  });
}
