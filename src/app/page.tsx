import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

const LOOP = [
  ["Intention", "What do I want to become?"],
  ["Plan", "What should I learn?"],
  ["Action", "What should I do today?"],
  ["Proof", "What did I actually build?"],
  ["Collaboration", "Who can help me?"],
  ["Feedback", "Am I improving?"],
] as const;

export default async function LandingPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6">
      <header className="flex items-center justify-between py-6">
        <div className="flex items-center gap-2 font-semibold">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-accent" aria-hidden />
          DevSwitch
        </div>
        <nav className="flex items-center gap-3">
          <Link href="/login" className="btn btn-ghost">
            Sign in
          </Link>
          <Link href="/register" className="btn btn-primary">
            Get started
          </Link>
        </nav>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center py-16 text-center">
        <p className="chip chip-accent mb-6">Your group&apos;s digital learning headquarters</p>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
          Learn together. Build together.
          <br />
          <span className="text-accent-strong">Become better developers.</span>
        </h1>
        <p className="mt-6 max-w-xl text-base text-muted">
          One private space for your dev circle: career roadmaps, daily focus, proof of work,
          discussions and accountability — instead of scattered chats, docs and spreadsheets.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/register" className="btn btn-primary px-6">
            Start your journey
          </Link>
          <Link href="/login" className="btn btn-ghost px-6">
            I have an account
          </Link>
        </div>

        <div className="mt-20 grid w-full grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {LOOP.map(([step, q], i) => (
            <div key={step} className="card p-4 text-left">
              <div className="font-mono text-xs text-faint">0{i + 1}</div>
              <div className="mt-1 text-sm font-semibold">{step}</div>
              <div className="mt-1 text-xs text-muted">{q}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="py-8 text-center text-xs text-faint">
        Learn together → Build together → Stay accountable → Become better developers
      </footer>
    </main>
  );
}
