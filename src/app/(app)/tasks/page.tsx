import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { Task } from "@/models";
import TaskBoard from "@/components/TaskBoard";

export const metadata = { title: "Tasks" };
export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const session = (await getSession())!;
  await dbConnect();
  const tasks = await Task.find({ userId: session.userId })
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  const plain = tasks.map((t) => ({
    id: String(t._id),
    title: t.title,
    description: t.description ?? "",
    status: t.status,
    priority: t.priority,
    dueDate: t.dueDate ?? "",
    skill: t.skill ?? "",
    tags: t.tags,
    proofs: t.proofs.map((p) => ({ type: p.type, url: p.url ?? "", note: p.note ?? "" })),
  }));

  return <TaskBoard initialTasks={plain} />;
}
