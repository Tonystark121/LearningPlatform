import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { todayStr } from "@/lib/dates";
import { getMyMembership, journeyProgress } from "@/lib/service";
import { CheckIn, Journey, User, WorkspaceMember } from "@/models";
import { Avatar, ProgressBar } from "@/components/ui";
import WorkspaceSetup from "@/components/WorkspaceSetup";
import InviteCode from "@/components/InviteCode";

export const metadata = { title: "Workspace" };
export const dynamic = "force-dynamic";

const ROLE_CHIP: Record<string, string> = {
  OWNER: "chip-accent",
  ADMIN: "chip-warning",
  MENTOR: "chip-success",
  MEMBER: "chip-neutral",
};

export default async function WorkspacePage() {
  const session = (await getSession())!;
  await dbConnect();
  const membership = await getMyMembership(session.userId);

  if (!membership) {
    return <WorkspaceSetup />;
  }

  const { workspace } = membership;
  const members = await WorkspaceMember.find({ workspaceId: workspace._id }).lean();
  const userIds = members.map((m) => m.userId);
  const [users, journeys, todayCheckins] = await Promise.all([
    User.find({ _id: { $in: userIds } })
      .select("name currentRole targetRole streakCurrent xp githubUsername hideFromLeaderboard")
      .lean(),
    Journey.find({ userId: { $in: userIds } }).lean(),
    CheckIn.find({ userId: { $in: userIds }, date: todayStr() }).lean(),
  ]);

  const userById = new Map(users.map((u) => [String(u._id), u]));
  const journeyByUser = new Map(journeys.map((j) => [String(j.userId), j]));
  const checkedInToday = new Set(todayCheckins.map((c) => String(c.userId)));

  const rows = members
    .map((m) => {
      const user = userById.get(String(m.userId));
      const journey = journeyByUser.get(String(m.userId));
      return {
        id: String(m.userId),
        role: m.role,
        name: user?.name ?? "Unknown",
        currentRole: user?.currentRole,
        targetRole: user?.targetRole,
        streak: user?.streakCurrent ?? 0,
        xp: user?.xp ?? 0,
        github: user?.githubUsername,
        progress: journeyProgress(journey ?? null).pct,
        activeToday: checkedInToday.has(String(m.userId)),
      };
    })
    .sort((a, b) => b.xp - a.xp);

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{workspace.name}</h1>
          {workspace.description && (
            <p className="mt-1 text-sm text-muted">{workspace.description}</p>
          )}
        </div>
        <InviteCode code={workspace.inviteCode} />
      </header>

      <h2 className="mb-3 text-base font-semibold">
        Members <span className="text-faint">({rows.length})</span>
      </h2>
      <ul className="card divide-y divide-border">
        {rows.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-4 px-4 py-4">
            <div className="relative">
              <Avatar name={m.name} size={40} />
              {m.activeToday && (
                <span
                  className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-surface bg-success"
                  title="Checked in today"
                  aria-label="Checked in today"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">{m.name}</span>
                <span className={`chip ${ROLE_CHIP[m.role]}`}>{m.role.toLowerCase()}</span>
                {m.github && (
                  <a
                    href={`https://github.com/${m.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-faint hover:text-accent-strong"
                  >
                    @{m.github}
                  </a>
                )}
              </div>
              {m.targetRole && (
                <div className="mt-0.5 text-xs text-muted">
                  {m.currentRole} → {m.targetRole}
                </div>
              )}
            </div>
            <div className="flex items-center gap-6">
              <div className="w-32">
                <div className="mb-1 flex justify-between text-xs text-faint">
                  <span>Journey</span>
                  <span>{m.progress}%</span>
                </div>
                <ProgressBar pct={m.progress} />
              </div>
              <div className="text-center">
                <div className="text-sm font-bold">{m.streak} 🔥</div>
                <div className="text-xs text-faint">streak</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-bold">{m.xp}</div>
                <div className="text-xs text-faint">XP</div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-xs text-faint">
        Share the invite code with your dev circle so they can join from the Workspace page after
        signing up.
      </p>
    </div>
  );
}
