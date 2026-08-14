import { destroySession } from "@/lib/auth";
import { handleApi } from "@/lib/api";

export async function POST() {
  return handleApi(async () => {
    await destroySession();
    return { ok: true };
  });
}
