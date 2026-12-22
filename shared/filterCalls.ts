import { dayjs, IST } from "./dayjs";
import type { Call, CallFilters, CallSummary } from "./types";

function digitsAndLettersPhone(value: string): string {
  return value.replace(/[+\s]/g, "");
}

function matchesSearch(call: Call, search: string): boolean {
  const needle = search.trim();
  if (!needle) {
    return true;
  }

  if (call.callerName.toLowerCase().includes(needle.toLowerCase())) {
    return true;
  }

  return digitsAndLettersPhone(call.callerNumber).includes(
    digitsAndLettersPhone(needle),
  );
}

function inIstDateRange(
  startTimeIso: string,
  from: string | undefined,
  to: string | undefined,
): boolean {
  const start = dayjs.utc(startTimeIso);

  if (from) {
    const fromStart = dayjs.tz(`${from} 00:00:00`, IST);
    if (start.isBefore(fromStart)) {
      return false;
    }
  }

  if (to) {
    const toEndExclusive = dayjs.tz(`${to} 00:00:00`, IST).add(1, "day");
    if (!start.isBefore(toEndExclusive)) {
      return false;
    }
  }

  return true;
}

export function filterAndSortCalls(calls: Call[], filters: CallFilters): Call[] {
  const matched = calls.filter((call) => {
    if (filters.search && !matchesSearch(call, filters.search)) {
      return false;
    }
    if (filters.outcome && call.outcome !== filters.outcome) {
      return false;
    }
    if (filters.language && call.language !== filters.language) {
      return false;
    }
    if (!inIstDateRange(call.startTime, filters.from, filters.to)) {
      return false;
    }
    return true;
  });

  const direction = filters.order === "asc" ? 1 : -1;

  return matched.sort((a, b) => {
    const cmp =
      filters.sortBy === "durationSec"
        ? a.durationSec - b.durationSec
        : a.startTime.localeCompare(b.startTime);
    return cmp * direction;
  });
}

export function summarizeCalls(calls: Call[]): CallSummary {
  const totalCalls = calls.length;
  const bookings = calls.filter((call) => call.outcome === "booked").length;
  const handedOff = calls.filter((call) => call.outcome === "handed_off").length;
  const nonMissed = calls.filter((call) => call.outcome !== "missed");
  const durationSum = nonMissed.reduce((sum, call) => sum + call.durationSec, 0);

  return {
    totalCalls,
    bookings,
    handedOffPercent: totalCalls === 0 ? 0 : (handedOff / totalCalls) * 100,
    avgDurationSec:
      nonMissed.length === 0 ? 0 : durationSum / nonMissed.length,
  };
}
