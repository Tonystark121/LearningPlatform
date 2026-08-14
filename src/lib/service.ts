import { Types } from "mongoose";
import {
  Activity,
  ActivityType,
  CheckIn,
  IJourney,
  Journey,
  Task,
  User,
  Workspace,
  WorkspaceMember,
} from "@/models";
import { addDays, todayStr, weekStart } from "@/lib/dates";

/* ---------------------------------------------------------------- */
/* Activity + XP                                                     */
/* ---------------------------------------------------------------- */

export async function recordActivity(params: {
  userId: string | Types.ObjectId;
  workspaceId?: string | Types.ObjectId | null;
  type: ActivityType;
  message: string;
}): Promise<void> {
  await Activity.create({
    userId: params.userId,
    workspaceId: params.workspaceId ?? undefined,
    type: params.type,
    message: params.message,
  });
}

export async function awardXp(userId: string | Types.ObjectId, amount: number): Promise<void> {
  await User.updateOne({ _id: userId }, { $inc: { xp: amount } });
}

/* ---------------------------------------------------------------- */
/* Workspace                                                         */
/* ---------------------------------------------------------------- */

export async function getMyMembership(userId: string) {
  const membership = await WorkspaceMember.findOne({ userId }).lean();
  if (!membership) return null;
  const workspace = await Workspace.findById(membership.workspaceId).lean();
  if (!workspace) return null;
  return { membership, workspace };
}

export function makeInviteCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

/* ---------------------------------------------------------------- */
/* Journey progress                                                  */
/* ---------------------------------------------------------------- */

export interface JourneyProgress {
  totalTopics: number;
  doneTopics: number;
  pct: number;
  currentPhase: string | null;
  currentTopic: string | null;
}

export function journeyProgress(journey: Pick<IJourney, "phases"> | null): JourneyProgress {
  if (!journey || !journey.phases.length) {
    return { totalTopics: 0, doneTopics: 0, pct: 0, currentPhase: null, currentTopic: null };
  }
  let total = 0;
  let done = 0;
  let currentPhase: string | null = null;
  let currentTopic: string | null = null;
  for (const phase of journey.phases) {
    for (const topic of phase.topics) {
      total++;
      if (topic.status === "DONE") done++;
      else if (!currentTopic) {
        currentPhase = phase.title;
        currentTopic = topic.title;
      }
    }
  }
  return {
    totalTopics: total,
    doneTopics: done,
    pct: total ? Math.round((done / total) * 100) : 0,
    currentPhase,
    currentTopic,
  };
}

/* ---------------------------------------------------------------- */
/* Streaks — updated when a check-in is submitted                    */
/* ---------------------------------------------------------------- */

export async function applyCheckInToStreak(userId: string, date: string): Promise<void> {
  const user = await User.findById(userId);
  if (!user) return;
  if (user.lastCheckInDate === date) return; // already counted today
  const yesterday = addDays(date, -1);
  const current = user.lastCheckInDate === yesterday ? user.streakCurrent + 1 : 1;
  user.streakCurrent = current;
  user.streakLongest = Math.max(user.streakLongest, current);
  user.lastCheckInDate = date;
  await user.save();
}

/* ---------------------------------------------------------------- */
/* Weekly stats                                                      */
/* ---------------------------------------------------------------- */

export interface WeekStats {
  plannedHours: number;
  actualMinutes: number;
  tasksCompleted: number;
  tasksOpen: number;
  daysActive: number;
  goalPct: number;
}

export async function getWeekStats(userId: string): Promise<WeekStats> {
  const user = await User.findById(userId).lean();
  const start = weekStart();
  const checkins = await CheckIn.find({ userId, date: { $gte: start } }).lean();
  const actualMinutes = checkins.reduce((sum, c) => sum + c.minutes, 0);
  const weekStartDate = new Date(start + "T00:00:00Z");
  const tasksCompleted = await Task.countDocuments({
    userId,
    status: "DONE",
    completedAt: { $gte: weekStartDate },
  });
  const tasksOpen = await Task.countDocuments({ userId, status: { $ne: "DONE" } });
  const plannedHours = user?.weeklyHours ?? 10;
  const goalPct = plannedHours
    ? Math.min(100, Math.round((actualMinutes / 60 / plannedHours) * 100))
    : 0;
  return {
    plannedHours,
    actualMinutes,
    tasksCompleted,
    tasksOpen,
    daysActive: new Set(checkins.map((c) => c.date)).size,
    goalPct,
  };
}

/* ---------------------------------------------------------------- */
/* Group pulse                                                       */
/* ---------------------------------------------------------------- */

export interface GroupPulse {
  memberCount: number;
  activeToday: number;
  avgJourneyPct: number;
}

export async function getGroupPulse(workspaceId: string | Types.ObjectId): Promise<GroupPulse> {
  const members = await WorkspaceMember.find({ workspaceId }).lean();
  const userIds = members.map((m) => m.userId);
  const today = todayStr();
  const activeToday = await CheckIn.countDocuments({ userId: { $in: userIds }, date: today });
  const journeys = await Journey.find({ userId: { $in: userIds } }).lean();
  const pcts = journeys.map((j) => journeyProgress(j).pct);
  const avgJourneyPct = pcts.length
    ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length)
    : 0;
  return { memberCount: members.length, activeToday, avgJourneyPct };
}
