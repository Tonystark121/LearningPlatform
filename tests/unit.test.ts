import { test } from "node:test";
import assert from "node:assert/strict";
import { levelForXp, levelProgress, xpForLevel, XP } from "../src/lib/levels";
import { addDays, formatMinutes, lastNDays, todayStr, weekStart } from "../src/lib/dates";
import { generateJourneyPhases, ROLE_TEMPLATES } from "../src/lib/journeyTemplates";
import { journeyProgress } from "../src/lib/service";
import type { IJourney } from "../src/models";

test("level curve is monotonic and starts at level 1", () => {
  assert.equal(levelForXp(0), 1);
  assert.equal(levelForXp(99), 1);
  assert.equal(levelForXp(100), 2);
  assert.equal(levelForXp(400), 3);
  assert.ok(levelForXp(10_000) > levelForXp(1_000));
  assert.equal(xpForLevel(levelForXp(400)), 400);
});

test("level progress percentage stays within 0-100", () => {
  for (const xp of [0, 50, 100, 399, 400, 12345]) {
    const { pct } = levelProgress(xp);
    assert.ok(pct >= 0 && pct <= 100, `pct out of range for xp=${xp}`);
  }
});

test("XP rewards are positive", () => {
  for (const v of Object.values(XP)) assert.ok(v > 0);
});

test("date helpers: addDays crosses month boundaries", () => {
  assert.equal(addDays("2026-01-31", 1), "2026-02-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(addDays("2024-02-28", 1), "2024-02-29"); // leap year
});

test("weekStart returns the Monday of the week", () => {
  assert.equal(weekStart("2026-08-14"), "2026-08-10"); // Friday → Monday
  assert.equal(weekStart("2026-08-10"), "2026-08-10"); // Monday → itself
  assert.equal(weekStart("2026-08-16"), "2026-08-10"); // Sunday → previous Monday
});

test("lastNDays returns n consecutive days ending today", () => {
  const days = lastNDays(7, "2026-08-14");
  assert.equal(days.length, 7);
  assert.equal(days[0], "2026-08-08");
  assert.equal(days[6], "2026-08-14");
});

test("formatMinutes renders hours and minutes", () => {
  assert.equal(formatMinutes(45), "45m");
  assert.equal(formatMinutes(60), "1h");
  assert.equal(formatMinutes(135), "2h 15m");
});

test("todayStr is a YYYY-MM-DD string", () => {
  assert.match(todayStr(), /^\d{4}-\d{2}-\d{2}$/);
});

test("journey generation: known role uses its template", () => {
  const phases = generateJourneyPhases("Backend Engineer", []);
  assert.equal(phases, ROLE_TEMPLATES["Backend Engineer"]);
  assert.ok(phases.length >= 4);
  assert.ok(phases.every((p) => p.topics.length > 0));
});

test("journey generation: custom role builds phases from target skills", () => {
  const phases = generateJourneyPhases("Platform Engineer", ["Terraform", "Go"]);
  assert.ok(phases.some((p) => p.title === "Terraform"));
  assert.ok(phases.some((p) => p.title === "Go"));
  assert.ok(phases.at(-1)!.topics.some((t) => t.title.includes("Platform Engineer")));
});

function fakeJourney(statuses: string[][]): Pick<IJourney, "phases"> {
  return {
    phases: statuses.map((topicStatuses, i) => ({
      _id: undefined as never,
      title: `Phase ${i + 1}`,
      topics: topicStatuses.map((status, j) => ({
        _id: undefined as never,
        title: `Topic ${j + 1}`,
        status: status as "TODO" | "IN_PROGRESS" | "DONE",
      })),
    })),
  };
}

test("journeyProgress counts done topics and finds current position", () => {
  const j = fakeJourney([
    ["DONE", "DONE"],
    ["DONE", "TODO", "TODO"],
  ]);
  const p = journeyProgress(j);
  assert.equal(p.totalTopics, 5);
  assert.equal(p.doneTopics, 3);
  assert.equal(p.pct, 60);
  assert.equal(p.currentPhase, "Phase 2");
  assert.equal(p.currentTopic, "Topic 2");
});

test("journeyProgress handles empty and complete journeys", () => {
  assert.equal(journeyProgress(null).pct, 0);
  const done = fakeJourney([["DONE"], ["DONE"]]);
  const p = journeyProgress(done);
  assert.equal(p.pct, 100);
  assert.equal(p.currentTopic, null);
});
