/** XP awards per action — kept in one place so the rules are auditable. */
export const XP = {
  TASK_COMPLETED: 20,
  TOPIC_COMPLETED: 15,
  PHASE_COMPLETED: 50,
  CHECKIN: 10,
  DISCUSSION_CREATED: 5,
  REPLY_CREATED: 5,
  RESOURCE_SHARED: 5,
} as const;

/** Level curve: level n requires 100 * n^2 total XP (level 1 at 0 XP). */
export function levelForXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
}

export function xpForLevel(level: number): number {
  return 100 * (level - 1) * (level - 1);
}

export function levelProgress(xp: number): { level: number; pct: number; next: number } {
  const level = levelForXp(xp);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const pct = next === base ? 0 : Math.round(((xp - base) / (next - base)) * 100);
  return { level, pct, next };
}
