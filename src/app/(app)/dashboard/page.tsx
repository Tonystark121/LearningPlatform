import Link from "next/link";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { formatMinutes, timeAgo, todayStr } from "@/lib/dates";
import { levelProgress } from "@/lib/levels";
import {
  getGroupPulse,
  getMyMembership,
  getWeekStats,
  journeyProgress,
} from "@/lib/service";
import { Activity, CheckIn, Journey, Task, User } from "@/models";
import { EmptyState, ProgressBar, StatCard } from "@/components/ui";
import TaskQuickToggle from "@/components/TaskQuickToggle";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = (await getSession())!;
  await dbConnect();

  const [user, journey, membership, week] = await Promise.all([
    User.findById(session.userId).lean(),
    Journey.findOne({ userId: session.userId }).lean(),
    getMyMembership(session.userId),
    getWeekStats(session.userId),
  ]);

  const progress = journeyProgress(journey);
  const level = levelProgress(user?.xp ?? 0);
  const today = todayStr();

  const [todayTasks, checkedInToday, recentActivity, pulse] = await Promise.all([
    Task.find({
      userId: session.userId,
      status: { $ne: "DONE" },
    })
      .sort({ dueDate: 1, priority: -1, createdAt: 1 })
      .limit(6)
      .lean(),
    CheckIn.findOne({ userId: session.userId, date: today }).lean(),
    membership
      ? Activity.find({ workspaceId: membership.workspace._id })
          .sort({ createdAt: -1 })
          .limit(8)
          .lean()
      : Activity.find({ userId: session.userId }).sort({ createdAt: -1 }).limit(8).lean(),
    membership ? getGroupPulse(String(membership.workspace._id)) : null,
  ]);

  const firstName = (user?.name ?? "there").split(" ")[0];

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Good to see you, {firstName} 👋</h1>
          <p className="mt-1 text-sm text-muted">
            {user?.currentRole} → <span className="text-accent-strong">{user?.targetRole}</span>
          </p>
        </div>
        {!checkedInToday && (
          <Link href="/checkin" className="btn btn-primary">
            Daily check-in
          </Link>
        )}
      </header>

      {/* Stats row */}
      <section
        aria-label="My progress"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        <StatCard
          label="Journey"
          value={`${progress.pct}%`}
          sub={`${progress.doneTopics}/${progress.totalTopics} topics done`}
        />
        <StatCard
          label="Streak"
          value={
            <span>
              {user?.streakCurrent ?? 0} <span aria-hidden>🔥</span>
            </span>
          }
          sub={`Longest: ${user?.streakLongest ?? 0} days`}
        />
        <StatCard
          label="This week"
          value={formatMinutes(week.actualMinutes)}
          sub={`of ${week.plannedHours}h goal (${week.goalPct}%)`}
        />
        <StatCard
          label="Tasks done"
          value={week.tasksCompleted}
          sub={`${week.tasksOpen} still open`}
        />
        <StatCard
          label="Level"
          value={level.level}
          sub={`${user?.xp ?? 0} XP · ${level.pct}% to next`}
        />
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Today's focus */}
        <section className="lg:col-span-2" aria-label="Today's focus">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Today&apos;s focus</h2>
            <Link href="/tasks" className="text-sm text-accent-strong hover:underline">
              All tasks →
            </Link>
          </div>
          {todayTasks.length === 0 ? (
            <EmptyState
              title="Your board is clear"
              message="Create a task for what you want to learn or build today — small, concrete steps win."
              action={
                <Link href="/tasks" className="btn btn-primary">
                  Create a task
                </Link>
              }
            />
          ) : (
            <ul className="card divide-y divide-border">
              {todayTasks.map((t) => (
                <li key={String(t._id)} className="flex items-center gap-3 px-4 py-3">
                  <TaskQuickToggle taskId={String(t._id)} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{t.title}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-faint">
                      {t.skill && <span className="chip chip-neutral">{t.skill}</span>}
                      {t.dueDate && (
                        <span className={t.dueDate < today ? "text-danger" : ""}>
                          due {t.dueDate}
                        </span>
                      )}
                      {t.status === "BLOCKED" && <span className="chip chip-danger">Blocked</span>}
                      {t.status === "IN_PROGRESS" && (
                        <span className="chip chip-warning">In progress</span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`chip ${
                      t.priority === "HIGH"
                        ? "chip-danger"
                        : t.priority === "MEDIUM"
                          ? "chip-warning"
                          : "chip-neutral"
                    }`}
                  >
                    {t.priority.toLowerCase()}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {/* Current roadmap position */}
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold">Where you are</h2>
              <Link href="/journey" className="text-sm text-accent-strong hover:underline">
                Full roadmap →
              </Link>
            </div>
            <div className="card p-4">
              {progress.currentTopic ? (
                <>
                  <div className="text-xs uppercase tracking-wide text-faint">
                    {progress.currentPhase}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-sm font-medium">
                    <span className="inline-block h-2 w-2 rounded-full bg-accent" aria-hidden />
                    Next up: {progress.currentTopic}
                  </div>
                </>
              ) : (
                <div className="text-sm text-muted">
                  {progress.totalTopics
                    ? "You've completed your whole roadmap. Incredible. Time to set a new goal!"
                    : "No roadmap yet — complete onboarding to generate one."}
                </div>
              )}
              <ProgressBar pct={progress.pct} className="mt-3" />
              <div className="mt-2 text-xs text-muted">{progress.pct}% complete</div>
            </div>
          </div>
        </section>

        {/* Right rail: group pulse + activity */}
        <section aria-label="Group activity">
          <h2 className="mb-3 text-base font-semibold">Group pulse</h2>
          {pulse ? (
            <div className="card grid grid-cols-3 divide-x divide-border text-center">
              <div className="p-3">
                <div className="text-lg font-bold">{pulse.memberCount}</div>
                <div className="text-xs text-muted">members</div>
              </div>
              <div className="p-3">
                <div className="text-lg font-bold">{pulse.activeToday}</div>
                <div className="text-xs text-muted">active today</div>
              </div>
              <div className="p-3">
                <div className="text-lg font-bold">{pulse.avgJourneyPct}%</div>
                <div className="text-xs text-muted">avg progress</div>
              </div>
            </div>
          ) : (
            <EmptyState
              title="No workspace yet"
              message="Create a workspace and invite your friends — learning together is the whole point."
              action={
                <Link href="/workspace" className="btn btn-primary">
                  Set up workspace
                </Link>
              }
            />
          )}

          <h2 className="mb-3 mt-6 text-base font-semibold">Recent activity</h2>
          {recentActivity.length === 0 ? (
            <p className="card px-4 py-6 text-sm text-muted">
              Quiet so far. Complete a task or check in to get things moving.
            </p>
          ) : (
            <ul className="card divide-y divide-border">
              {recentActivity.map((a) => (
                <li key={String(a._id)} className="flex items-start gap-3 px-4 py-3">
                  <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-sm">{a.message}</p>
                    <p className="mt-0.5 text-xs text-faint">{timeAgo(a.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
