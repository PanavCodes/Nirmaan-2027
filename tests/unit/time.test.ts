import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { content } from "@/content";
import {
  countdownParts,
  formatDateIN,
  formatINR,
  formatMoment,
  formatLogClock,
  formatTimeIN,
  problemsUnlocked,
  stageStatus,
  type StageStatus,
} from "@/lib/time";

const stage = (id: string) => {
  const s = content.rounds.find((r) => r.id === id);
  if (!s) throw new Error(`no stage ${id}`);
  return s;
};
const at = (iso: string) => new Date(iso);
const statuses = (now: Date): Record<string, StageStatus> =>
  Object.fromEntries(content.rounds.map((r) => [r.id, stageStatus(r, now)]));

describe("stageStatus — five fixture dates across the event", () => {
  test("launch day (28 Dec 2026): registration running, rest queued", () => {
    assert.deepEqual(statuses(at("2026-12-28T10:00:00+05:30")), {
      registration: "running",
      round1: "queued",
      regClose: "queued",
      shortlist: "queued",
      finale: "queued",
    });
  });

  test("Round 1 opening minute (1 Jan 2027 12:00 IST): round1 running", () => {
    assert.deepEqual(statuses(at("2027-01-01T12:00:00+05:30")), {
      registration: "running",
      round1: "running",
      regClose: "queued",
      shortlist: "queued",
      finale: "queued",
    });
  });

  test("after registration closes (22 Jan 2027): registration done, round1 still running", () => {
    assert.deepEqual(statuses(at("2027-01-22T09:00:00+05:30")), {
      registration: "done",
      round1: "running",
      regClose: "done",
      shortlist: "queued",
      finale: "queued",
    });
  });

  test("shortlist day (24 Jan 2027 15:00 IST): shortlist running, round1 done", () => {
    assert.deepEqual(statuses(at("2027-01-24T15:00:00+05:30")), {
      registration: "done",
      round1: "done",
      regClose: "done",
      shortlist: "running",
      finale: "queued",
    });
  });

  test("day after the finale (31 Jan 2027): everything done", () => {
    assert.deepEqual(statuses(at("2027-01-31T08:00:00+05:30")), {
      registration: "done",
      round1: "done",
      regClose: "done",
      shortlist: "done",
      finale: "done",
    });
  });

  test("boundaries: round1 end minute is still running, one ms later done", () => {
    const end = at("2027-01-23T23:59:00+05:30");
    assert.equal(stageStatus(stage("round1"), end), "running");
    assert.equal(stageStatus(stage("round1"), new Date(end.getTime() + 1)), "done");
  });

  test("date-only finale is running all IST day, including 23:59", () => {
    assert.equal(stageStatus(stage("finale"), at("2027-01-30T23:59:59+05:30")), "running");
    assert.equal(stageStatus(stage("finale"), at("2027-01-29T23:59:59+05:30")), "queued");
  });
});

describe("formatting (Indian locale, IST)", () => {
  test("formatINR uses en-IN grouping and no decimals", () => {
    assert.equal(formatINR(11000), "₹11,000");
    assert.equal(formatINR(20000), "₹20,000");
    assert.equal(formatINR(100000), "₹1,00,000");
  });

  test("formatDateIN is '30 Jan 2027' and is IST, not UTC", () => {
    assert.equal(formatDateIN(content.dates.finale), "30 Jan 2027");
    // 00:30 IST on 1 Jan is still 31 Dec in UTC — must print the IST date.
    assert.equal(formatDateIN("2027-01-01T00:30:00+05:30"), "1 Jan 2027");
  });

  test("formatLogClock: 24h IST stamp, never a time for date-only moments", () => {
    assert.equal(formatLogClock(content.dates.round1Start), "12:00:00");
    assert.equal(formatLogClock(content.dates.round1End), "23:59:00");
    assert.equal(formatLogClock(content.dates.shortlistAnnounce), "--:--:--");
  });

  test("formatTimeIN shows 12-hour time with IST", () => {
    assert.equal(formatTimeIN(content.dates.round1Start), "12:00 PM IST");
    assert.equal(formatTimeIN(content.dates.round1End), "11:59 PM IST");
  });

  test("formatMoment never prints a time for date-only moments", () => {
    assert.equal(formatMoment(content.dates.shortlistAnnounce), "24 Jan 2027");
    assert.equal(formatMoment(content.dates.round1Start), "1 Jan 2027, 12:00 PM IST");
  });
});

describe("countdown + problem unlock", () => {
  test("countdownParts splits the remaining time and stops at zero", () => {
    const target = content.dates.registrationClose;
    assert.deepEqual(countdownParts(target, at("2027-01-20T22:58:30+05:30")), {
      days: 1,
      hours: 1,
      minutes: 0,
      seconds: 30,
      done: false,
    });
    assert.equal(countdownParts(target, at("2027-01-22T00:00:00+05:30")).done, true);
    assert.equal(countdownParts(target, at("2027-01-22T00:00:00+05:30")).days, 0);
  });

  test("problems stay locked with zero statements even after release time", () => {
    const release = content.problemStatements.release;
    assert.equal(problemsUnlocked(release, 0, at("2027-01-05T00:00:00+05:30")), false);
    assert.equal(problemsUnlocked(release, 4, at("2027-01-01T11:59:59+05:30")), false);
    assert.equal(problemsUnlocked(release, 4, at("2027-01-01T12:00:00+05:30")), true);
  });
});
