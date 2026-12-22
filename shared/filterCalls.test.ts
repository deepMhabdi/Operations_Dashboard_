import { describe, expect, it } from "vitest";
import { filterAndSortCalls, summarizeCalls } from "./filterCalls";
import type { Call, CallFilters } from "./types";

function call(overrides: Partial<Call> & Pick<Call, "id" | "startTime">): Call {
  return {
    callerName: "Asha Sharma",
    callerNumber: "555 00001",
    durationSec: 60,
    language: "english",
    outcome: "answered",
    transcript: [{ speaker: "agent", text: "Hello" }],
    ...overrides,
  };
}

function filters(overrides: Partial<CallFilters> = {}): CallFilters {
  return {
    sortBy: "startTime",
    order: "asc",
    page: 1,
    pageSize: 10,
    ...overrides,
  };
}

describe("filterAndSortCalls", () => {
  it("matches caller name case-insensitively", () => {
    const calls = [
      call({ id: "1", startTime: "2024-06-15T10:00:00.000Z", callerName: "Asha Sharma" }),
      call({ id: "2", startTime: "2024-06-15T11:00:00.000Z", callerName: "Ravi Patel" }),
    ];

    const result = filterAndSortCalls(calls, filters({ search: "ASHA" }));
    expect(result.map((row) => row.id)).toEqual(["1"]);
  });

  it("matches phone numbers ignoring spaces and +", () => {
    const calls = [
      call({
        id: "1",
        startTime: "2024-06-15T10:00:00.000Z",
        callerNumber: "555 00001",
      }),
      call({
        id: "2",
        startTime: "2024-06-15T11:00:00.000Z",
        callerNumber: "555 00002",
      }),
    ];

    const result = filterAndSortCalls(calls, filters({ search: "55500001" }));
    expect(result.map((row) => row.id)).toEqual(["1"]);
  });

  it("treats from and to as inclusive IST calendar days", () => {
    const calls = [
      call({ id: "before", startTime: "2024-06-14T18:29:59.000Z" }),
      call({ id: "start", startTime: "2024-06-14T18:30:00.000Z" }),
      call({ id: "end", startTime: "2024-06-15T18:29:59.000Z" }),
      call({ id: "after", startTime: "2024-06-15T18:30:00.000Z" }),
    ];

    const result = filterAndSortCalls(
      calls,
      filters({ from: "2024-06-15", to: "2024-06-15" }),
    );

    expect(result.map((row) => row.id)).toEqual(["start", "end"]);
  });

  it("sorts by durationSec", () => {
    const calls = [
      call({ id: "long", startTime: "2024-06-15T10:00:00.000Z", durationSec: 300 }),
      call({ id: "short", startTime: "2024-06-15T11:00:00.000Z", durationSec: 30 }),
    ];

    const result = filterAndSortCalls(
      calls,
      filters({ sortBy: "durationSec", order: "asc" }),
    );
    expect(result.map((row) => row.id)).toEqual(["short", "long"]);
  });
});

describe("summarizeCalls", () => {
  it("excludes missed calls from average duration", () => {
    const calls = [
      call({
        id: "1",
        startTime: "2024-06-15T10:00:00.000Z",
        durationSec: 100,
        outcome: "answered",
      }),
      call({
        id: "2",
        startTime: "2024-06-15T11:00:00.000Z",
        durationSec: 0,
        outcome: "missed",
        transcript: [],
      }),
    ];

    const summary = summarizeCalls(calls);
    expect(summary.totalCalls).toBe(2);
    expect(summary.avgDurationSec).toBe(100);
  });
});
