# DevSwitch — Developer Learning HQ

A private, collaborative learning platform for a group of developers who want to
learn together, stay accountable, and transition into better technical roles.
Think **GitHub + Notion + Discord + Linear**, purpose-built for a small dev
circle.

> Learn together → Build together → Stay accountable → Become better developers

## What's inside (Phase 1 + 2 features, all working)

| Area | Features |
| --- | --- |
| **Auth** | Email/password accounts, JWT session cookies, route protection |
| **Onboarding** | 4-step wizard: profile → career goal → skills → weekly commitment |
| **Learning Journey** | Auto-generated roadmap from role templates (Backend, Frontend, Full Stack, DevOps, Salesforce, Data, AI + custom roles), phases → topics, progress tracking |
| **Dashboard** | Today's focus, journey progress, streak, weekly goal %, level/XP, group pulse, activity feed |
| **Tasks** | Statuses (todo / in progress / blocked / done), priorities, due dates, skills, **proof of work** (GitHub PR/commit/repo/demo/…) |
| **Daily check-in** | < 60-second check-in, streak tracking, 14-day consistency strip, duplicate protection |
| **Workspace** | Create/join via invite code, roles (owner/admin/mentor/member), member progress overview |
| **Discussions** | 7 categories (question, idea, resource, career, architecture, help wanted, announcement), code blocks, replies, accepted answers, pinning |
| **Knowledge Hub** | Share articles/videos/courses/repos with difficulty + tech tags, bookmarks |
| **Gamification** | XP for meaningful actions, level curve, streaks — professional, not childish |

## Tech stack

- **Next.js 15** (App Router, server components) + **TypeScript** (strict)
- **Tailwind CSS v4** with a custom dark developer-focused design system
- **MongoDB** via **Mongoose** — works with MongoDB Atlas, a local MongoDB, or
  a zero-setup embedded dev database
- **Zod** for API validation, **jose** JWT sessions, **bcryptjs** password hashing

Architecture: modular monolith. Server components read from the DB directly;
mutations go through validated `/api/*` route handlers.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000 — that's it.

With no `MONGODB_URI` set, the app starts an **embedded MongoDB**
(mongodb-memory-server) persisted to `./data/db`, so you can use it
immediately with zero database setup.
(Requires downloading a MongoDB binary on first run.)

### Using a real MongoDB (recommended for your group)

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas)
   (or run MongoDB yourself / use any MongoDB-compatible server).
2. Copy `.env.example` to `.env.local` and set:

```bash
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/learning-platform
AUTH_SECRET=$(openssl rand -hex 32)
```

### Demo data (optional)

```bash
npm run seed
```

Creates a demo workspace with two users —
`rajeev@demo.dev` / `ankit@demo.dev` (password `demo1234`).

## Deploying for your group

### Deploy to Vercel (recommended)

Serverless hosts have no persistent disk, so the embedded dev database does
**not** work there — you need a real MongoDB first:

1. **Database:** create a free M0 cluster on
   [MongoDB Atlas](https://www.mongodb.com/atlas), add a database user, and
   under *Network Access* allow `0.0.0.0/0` (Vercel's IPs change). Copy the
   connection string from *Connect → Drivers*.
2. **Import:** go to [vercel.com/new](https://vercel.com/new), sign in with
   GitHub, and import this repository. Framework preset: **Next.js**
   (auto-detected) — no build settings to change.
3. **Environment variables** (Project → Settings → Environment Variables):

   | Name | Value |
   | --- | --- |
   | `MONGODB_URI` | `mongodb+srv://user:pass@cluster…/learning-platform` |
   | `AUTH_SECRET` | output of `openssl rand -hex 32` |

4. **Deploy.** Your app is live at `https://<project>.vercel.app` — share
   that link with your group.

The app fails fast with a clear error if either variable is missing in
production, so a half-configured deploy can't silently run insecurely.

### Any other Node host (Railway, Render, VPS)

Set the same two environment variables, then `npm run build && npm start`.

### After deploying

First person registers, creates the workspace, and shares the **invite code**
from the Workspace page. Everyone else registers and joins with the code.

## Testing

```bash
npm test          # unit tests: progress, streak dates, levels, roadmap generation
npm run smoke     # E2E smoke test over HTTP (run against a running server: BASE=http://localhost:3000)
```

## Project structure

```
src/
  app/                 # routes
    (app)/             # authenticated app shell (sidebar layout)
      dashboard/  journey/  tasks/  checkin/
      discussions/  resources/  workspace/
    api/               # validated mutation endpoints
    login/  register/  onboarding/
  components/          # client + shared UI components
  lib/                 # db, auth, service logic, roadmap templates, XP rules
  models/              # Mongoose schemas (User, Workspace, Journey, Task, …)
scripts/               # seed + smoke test
tests/                 # unit tests (node:test)
```

## Roadmap (next phases)

- **Phase 3 — Developer features:** GitHub activity integration, group projects, challenges
- **Phase 4 — Intelligence:** AI learning assistant + weekly coach
- **Phase 5 — Career:** skill matrix, career-readiness dashboard, interview prep

Product decisions worth knowing:

- Progress is driven by *doing* (topics, tasks, check-ins), never by vanity metrics.
- Proof of work is attached to tasks — GitHub links are evidence, not a score.
- Accountability is designed to be healthy: streaks and goals, no shaming.
