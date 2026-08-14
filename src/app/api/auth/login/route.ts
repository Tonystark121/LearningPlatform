import { z } from "zod";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { ApiError, handleApi, parseBody } from "@/lib/api";
import { User } from "@/models";

const schema = z.object({
  email: z.string().email("That doesn't look like a valid email"),
  password: z.string().min(1, "Please enter your password"),
});

export async function POST(req: Request) {
  return handleApi(async () => {
    await dbConnect();
    const body = parseBody(schema, await req.json());
    const user = await User.findOne({ email: body.email.toLowerCase() });
    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
      throw new ApiError("Email or password is incorrect.", 401);
    }
    await createSession({ userId: String(user._id), email: user.email, name: user.name });
    return { ok: true, onboarded: user.onboarded };
  });
}
