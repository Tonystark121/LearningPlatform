"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const ROLES = [
  "Backend Engineer",
  "Frontend Engineer",
  "Full Stack Engineer",
  "DevOps Engineer",
  "Salesforce Developer",
  "Data Engineer",
  "AI Engineer",
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const STEPS = ["Profile", "Career goal", "Skills", "Commitment"] as const;

export default function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // form state
  const [currentRole, setCurrentRole] = useState("");
  const [experienceYears, setExperienceYears] = useState<number | "">("");
  const [githubUsername, setGithubUsername] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [technologies, setTechnologies] = useState("");
  const [targetSkills, setTargetSkills] = useState("");
  const [weeklyHours, setWeeklyHours] = useState(10);
  const [preferredDays, setPreferredDays] = useState<string[]>(["Mon", "Tue", "Wed", "Thu", "Fri"]);
  const [studyTime, setStudyTime] = useState("8 PM – 10 PM");

  const effectiveTarget = targetRole === "__custom" ? customRole : targetRole;

  const canNext = useMemo(() => {
    if (step === 0) return currentRole.trim().length > 0;
    if (step === 1) return effectiveTarget.trim().length > 0;
    if (step === 2) return true;
    return weeklyHours >= 1;
  }, [step, currentRole, effectiveTarget, weeklyHours]);

  function toggleDay(day: string) {
    setPreferredDays((d) => (d.includes(day) ? d.filter((x) => x !== day) : [...d, day]));
  }

  async function finish() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentRole: currentRole.trim(),
          targetRole: effectiveTarget.trim(),
          experienceYears: experienceYears === "" ? undefined : Number(experienceYears),
          technologies: technologies.split(",").map((s) => s.trim()).filter(Boolean),
          targetSkills: targetSkills.split(",").map((s) => s.trim()).filter(Boolean),
          githubUsername: githubUsername.trim() || undefined,
          linkedinUrl: linkedinUrl.trim() || undefined,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          weeklyHours,
          preferredDays,
          studyTime: studyTime.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Couldn't save your setup. Please try again.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Your answers are still here — try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col px-6 py-12">
      <div className="mb-2 flex items-center gap-2 font-semibold">
        <span className="inline-block h-2.5 w-2.5 rounded-sm bg-accent" aria-hidden />
        DevSwitch
      </div>
      <h1 className="text-2xl font-bold">Let&apos;s build your learning journey</h1>
      <p className="mt-1 text-sm text-muted">
        Four quick steps — we&apos;ll generate a personalized roadmap at the end.
      </p>

      {/* Stepper */}
      <ol className="mt-8 flex items-center gap-2" aria-label="Onboarding progress">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-1 flex-col gap-1.5">
            <span
              className={`h-1.5 rounded-full ${i <= step ? "bg-accent" : "bg-surface-raised"}`}
              aria-hidden
            />
            <span className={`text-xs ${i === step ? "text-text font-medium" : "text-faint"}`}>
              {s}
            </span>
          </li>
        ))}
      </ol>

      <div className="card mt-6 p-6">
        {step === 0 && (
          <div className="flex flex-col gap-4">
            <div>
              <label className="label" htmlFor="currentRole">
                What&apos;s your current role?
              </label>
              <input
                id="currentRole"
                className="input"
                placeholder="e.g. Frontend Developer"
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="exp">
                Years of experience
              </label>
              <input
                id="exp"
                type="number"
                min={0}
                max={50}
                className="input"
                value={experienceYears}
                onChange={(e) =>
                  setExperienceYears(e.target.value === "" ? "" : Number(e.target.value))
                }
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="gh">
                  GitHub username <span className="text-faint">(optional)</span>
                </label>
                <input
                  id="gh"
                  className="input"
                  placeholder="octocat"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="li">
                  LinkedIn URL <span className="text-faint">(optional)</span>
                </label>
                <input
                  id="li"
                  className="input"
                  placeholder="https://linkedin.com/in/…"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <fieldset>
            <legend className="label">What role are you working towards?</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setTargetRole(r)}
                  className={`rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                    targetRole === r
                      ? "border-accent bg-accent-soft text-text"
                      : "border-border bg-bg-subtle text-muted hover:border-border-strong"
                  }`}
                  aria-pressed={targetRole === r}
                >
                  {r}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setTargetRole("__custom")}
                className={`rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                  targetRole === "__custom"
                    ? "border-accent bg-accent-soft text-text"
                    : "border-border bg-bg-subtle text-muted hover:border-border-strong"
                }`}
                aria-pressed={targetRole === "__custom"}
              >
                Something else…
              </button>
            </div>
            {targetRole === "__custom" && (
              <input
                className="input mt-3"
                placeholder="e.g. Platform Engineer"
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                aria-label="Custom target role"
              />
            )}
          </fieldset>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <div>
              <label className="label" htmlFor="tech">
                Technologies you already know
              </label>
              <input
                id="tech"
                className="input"
                placeholder="JavaScript, React, SQL (comma-separated)"
                value={technologies}
                onChange={(e) => setTechnologies(e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="skills">
                Skills you want to learn
              </label>
              <input
                id="skills"
                className="input"
                placeholder="Node.js, Docker, System Design (comma-separated)"
                value={targetSkills}
                onChange={(e) => setTargetSkills(e.target.value)}
              />
              <p className="mt-1 text-xs text-faint">
                Used to personalize your roadmap when your target role is custom.
              </p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-5">
            <div>
              <label className="label" htmlFor="hours">
                Hours per week you can commit: <strong>{weeklyHours}h</strong>
              </label>
              <input
                id="hours"
                type="range"
                min={1}
                max={40}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
            <fieldset>
              <legend className="label">Preferred study days</legend>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(d)}
                    aria-pressed={preferredDays.includes(d)}
                    className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                      preferredDays.includes(d)
                        ? "border-accent bg-accent-soft text-text"
                        : "border-border bg-bg-subtle text-muted hover:border-border-strong"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </fieldset>
            <div>
              <label className="label" htmlFor="time">
                Preferred study time
              </label>
              <input
                id="time"
                className="input"
                value={studyTime}
                onChange={(e) => setStudyTime(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-between">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0 || loading}
        >
          Back
        </button>
        {step < STEPS.length - 1 ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setStep((s) => s + 1)}
            disabled={!canNext}
          >
            Continue
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={finish} disabled={loading}>
            {loading ? "Generating your roadmap…" : "Generate my roadmap"}
          </button>
        )}
      </div>
    </main>
  );
}
