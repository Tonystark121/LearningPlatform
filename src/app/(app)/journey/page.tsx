import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { journeyProgress } from "@/lib/service";
import { Journey } from "@/models";
import { EmptyState, ProgressBar } from "@/components/ui";
import TopicControl from "@/components/TopicControl";
import Link from "next/link";

export const metadata = { title: "My Journey" };
export const dynamic = "force-dynamic";

export default async function JourneyPage() {
  const session = (await getSession())!;
  await dbConnect();
  const journey = await Journey.findOne({ userId: session.userId }).lean();

  if (!journey) {
    return (
      <EmptyState
        title="No learning journey yet"
        message="Complete onboarding to generate your personalized roadmap."
        action={
          <Link href="/onboarding" className="btn btn-primary">
            Set up my journey
          </Link>
        }
      />
    );
  }

  const progress = journeyProgress(journey);
  let reachedCurrent = false;

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">{journey.title}</h1>
        <div className="mt-3 flex items-center gap-4">
          <ProgressBar pct={progress.pct} className="flex-1" />
          <span className="text-sm font-medium text-muted">
            {progress.doneTopics}/{progress.totalTopics} · {progress.pct}%
          </span>
        </div>
      </header>

      <ol className="flex flex-col gap-6">
        {journey.phases.map((phase, phaseIdx) => {
          const phaseDone = phase.topics.every((t) => t.status === "DONE");
          const phaseTotal = phase.topics.length;
          const phaseDoneCount = phase.topics.filter((t) => t.status === "DONE").length;
          const isCurrent = !phaseDone && !reachedCurrent;
          if (isCurrent) reachedCurrent = true;

          return (
            <li key={String(phase._id)} className="card overflow-hidden">
              <div
                className={`flex items-center justify-between border-b border-border px-5 py-4 ${
                  isCurrent ? "bg-accent-soft" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      phaseDone
                        ? "bg-success-soft text-success"
                        : isCurrent
                          ? "bg-accent text-white"
                          : "bg-surface-raised text-faint"
                    }`}
                    aria-hidden
                  >
                    {phaseDone ? "✓" : phaseIdx + 1}
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold">{phase.title}</h2>
                    <p className="text-xs text-faint">
                      {phaseDoneCount}/{phaseTotal} topics
                      {isCurrent && " · current phase"}
                    </p>
                  </div>
                </div>
                {phaseDone && <span className="chip chip-success">Complete</span>}
              </div>
              <ul className="divide-y divide-border">
                {phase.topics.map((topic) => (
                  <li key={String(topic._id)} className="flex items-center gap-3 px-5 py-3">
                    <TopicControl
                      phaseId={String(phase._id)}
                      topicId={String(topic._id)}
                      status={topic.status}
                    />
                    <div className="min-w-0 flex-1">
                      <span
                        className={`text-sm ${
                          topic.status === "DONE" ? "text-faint line-through" : ""
                        }`}
                      >
                        {topic.title}
                      </span>
                    </div>
                    {topic.estimatedHours ? (
                      <span className="font-mono text-xs text-faint">~{topic.estimatedHours}h</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
