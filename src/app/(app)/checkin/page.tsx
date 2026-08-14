import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { lastNDays, todayStr } from "@/lib/dates";
import { CheckIn, User } from "@/models";
import CheckinForm from "@/components/CheckinForm";

export const metadata = { title: "Daily check-in" };
export const dynamic = "force-dynamic";

export default async function CheckinPage() {
  const session = (await getSession())!;
  await dbConnect();
  const today = todayStr();
  const [user, todayCheckIn, recent] = await Promise.all([
    User.findById(session.userId).lean(),
    CheckIn.findOne({ userId: session.userId, date: today }).lean(),
    CheckIn.find({ userId: session.userId }).sort({ date: -1 }).limit(14).lean(),
  ]);

  const days = lastNDays(14);
  const checked = new Set(recent.map((c) => c.date));

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold">Daily check-in</h1>
      <p className="mt-1 text-sm text-muted">
        60 seconds of honesty keeps the streak alive. Current streak:{" "}
        <strong className="text-text">{user?.streakCurrent ?? 0} days 🔥</strong>
      </p>

      {/* 14-day consistency strip */}
      <div className="card mt-4 p-4">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">
          Last 14 days
        </div>
        <div className="flex gap-1.5" aria-label="Check-in history, last 14 days">
          {days.map((d) => (
            <span
              key={d}
              title={`${d}: ${checked.has(d) ? "checked in" : "no check-in"}`}
              className={`h-6 flex-1 rounded ${
                checked.has(d) ? "bg-success" : "bg-surface-raised"
              }`}
            />
          ))}
        </div>
      </div>

      {todayCheckIn ? (
        <div className="card mt-6 p-6">
          <div className="chip chip-success mb-3">Checked in today ✓</div>
          <dl className="flex flex-col gap-3 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-faint">
                Worked on
              </dt>
              <dd className="mt-0.5">{todayCheckIn.workedOn}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-faint">Time</dt>
              <dd className="mt-0.5">{todayCheckIn.minutes} minutes</dd>
            </div>
            {todayCheckIn.learned && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-faint">
                  Learned
                </dt>
                <dd className="mt-0.5">{todayCheckIn.learned}</dd>
              </div>
            )}
            {todayCheckIn.blockers && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-faint">
                  Blocked by
                </dt>
                <dd className="mt-0.5">{todayCheckIn.blockers}</dd>
              </div>
            )}
            {todayCheckIn.tomorrow && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-faint">
                  Tomorrow
                </dt>
                <dd className="mt-0.5">{todayCheckIn.tomorrow}</dd>
              </div>
            )}
          </dl>
          <p className="mt-4 text-sm text-muted">See you tomorrow. Same time, same energy. 💪</p>
        </div>
      ) : (
        <CheckinForm />
      )}
    </div>
  );
}
