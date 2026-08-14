import { z } from "zod";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { ApiError, handleApi, parseBody } from "@/lib/api";
import { User } from "@/models";

const schema = z.object({
  name: z.string().min(1, "Please tell us your name").max(80),
  email: z.string().email("That doesn't look like a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: Request) {
  return handleApi(async () => {
    await dbConnect();
    const body = parseBody(schema, await req.json());
    const existing = await User.findOne({ email: body.email.toLowerCase() }).lean();
    if (existing) throw new ApiError("An account with this email already exists. Try signing in.", 409);
    const passwordHash = await bcrypt.hash(body.password, 10);
    const user = await User.create({
      name: body.name,
      email: body.email.toLowerCase(),
      passwordHash,
    });
    await createSession({ userId: String(user._id), email: user.email, name: user.name });
    return { ok: true, onboarded: false };
  });
}
