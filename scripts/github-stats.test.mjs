import assert from "node:assert/strict";
import test from "node:test";
import { getStreaks, parseContributionCalendar, rankLanguages, toWeeks } from "../src/lib/github-stats-math.ts";

const days = (...counts) => counts.map((count, index) => ({ date: `2026-01-${String(index + 1).padStart(2, "0")}`, count }));

test("returns zero streaks when there are no days", () => {
  assert.deepEqual(getStreaks([]), { current: 0, longest: 0 });
});

test("finds the longest and the current streak", () => {
  assert.deepEqual(getStreaks(days(1, 1, 1, 0, 2, 2)), { current: 2, longest: 3 });
});

test("keeps the current streak alive while today is still empty", () => {
  assert.deepEqual(getStreaks(days(0, 4, 4, 0)), { current: 2, longest: 2 });
});

test("ranks languages by bytes and returns percentages", () => {
  const repos = [
    [{ name: "CSS", size: 10 }, { name: "TypeScript", size: 60 }],
    [{ name: "TypeScript", size: 30 }],
  ];
  assert.deepEqual(rankLanguages(repos, 1), [{ name: "TypeScript", percent: 90 }]);
});

const cell = (index, date, level) => `<td data-ix="0" data-date="${date}" id="contribution-day-component-0-${index}" data-level="${level}" class="ContributionCalendar-day"></td>`;
const tip = (index, text) => `<tool-tip id="t${index}" for="contribution-day-component-0-${index}" class="sr-only">${text}</tool-tip>`;

test("parses the public calendar into date-ordered days with counts", () => {
  const html = cell(0, "2026-01-02", 4) + cell(1, "2026-01-01", 0) + tip(0, "1,204 contributions on January 2nd.") + tip(1, "No contributions on January 1st.");
  assert.deepEqual(parseContributionCalendar(html), [
    { date: "2026-01-01", count: 0, level: 0 },
    { date: "2026-01-02", count: 1204, level: 4 },
  ]);
});

test("splits days into Sunday-first weeks", () => {
  const weeks = toWeeks([{ date: "2026-01-02" }, { date: "2026-01-03" }, { date: "2026-01-04" }]);
  assert.deepEqual(weeks.map((week) => week.length), [2, 1]);
});
