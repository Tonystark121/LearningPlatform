import { ApiError, handleApi, requireUser } from "@/lib/api";
import { Resource } from "@/models";
import { Types } from "mongoose";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Params) {
  return handleApi(async () => {
    const session = await requireUser();
    const { id } = await params;
    const resource = await Resource.findById(id);
    if (!resource) throw new ApiError("Resource not found.", 404);
    const uid = new Types.ObjectId(session.userId);
    const has = resource.bookmarkedBy.some((b) => String(b) === session.userId);
    if (has) {
      resource.bookmarkedBy = resource.bookmarkedBy.filter(
        (b) => String(b) !== session.userId
      );
    } else {
      resource.bookmarkedBy.push(uid);
    }
    await resource.save();
    return { ok: true, bookmarked: !has };
  });
}
