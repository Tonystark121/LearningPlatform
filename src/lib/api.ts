import { NextResponse } from "next/server";
import { ZodError, ZodType } from "zod";
import { dbConnect } from "@/lib/db";
import { getSession, SessionPayload } from "@/lib/auth";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireUser(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new ApiError("You need to sign in to do that.", 401);
  await dbConnect();
  return session;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    if (e instanceof ZodError) {
      const first = e.issues[0];
      throw new ApiError(
        first ? `${first.path.join(".") || "input"}: ${first.message}` : "Invalid input",
        422
      );
    }
    throw e;
  }
}

/** Wrap a route handler with auth/validation error handling. */
export function handleApi<T>(fn: () => Promise<T>): Promise<NextResponse> {
  return fn()
    .then((data) => NextResponse.json(data ?? { ok: true }))
    .catch((e: unknown) => {
      if (e instanceof ApiError) return jsonError(e.message, e.status);
      console.error("[api]", e);
      return jsonError(
        "Something went wrong on our side. Your data is safe — please try again.",
        500
      );
    });
}
