import { dayjs } from "./dayjs";
import type {
  CallFilters,
  Language,
  Outcome,
  SortBy,
  SortOrder,
} from "./types";

const OUTCOMES: readonly Outcome[] = [
  "booked",
  "answered",
  "handed_off",
  "missed",
];
const LANGUAGES: readonly Language[] = ["english", "hindi", "marathi"];
const SORT_BY: readonly SortBy[] = ["startTime", "durationSec"];
const ORDERS: readonly SortOrder[] = ["asc", "desc"];

const DATE_FORMAT = "YYYY-MM-DD";
export const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

function firstString(value: unknown): string | undefined {
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value) && typeof value[0] === "string") {
    return value[0];
  }
  return undefined;
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback;
  }
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return fallback;
  }
  return parsed;
}

function parseIstDate(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }
  const parsed = dayjs(value, DATE_FORMAT, true);
  if (!parsed.isValid() || parsed.format(DATE_FORMAT) !== value) {
    return undefined;
  }
  return value;
}

function isOutcome(value: string): value is Outcome {
  return (OUTCOMES as readonly string[]).includes(value);
}

function isLanguage(value: string): value is Language {
  return (LANGUAGES as readonly string[]).includes(value);
}

function isSortBy(value: string): value is SortBy {
  return (SORT_BY as readonly string[]).includes(value);
}

function isOrder(value: string): value is SortOrder {
  return (ORDERS as readonly string[]).includes(value);
}

export function parseCallQuery(query: object): CallFilters {
  const record = query as Record<string, unknown>;
  const search = firstString(record.search)?.trim() || undefined;
  const outcomeRaw = firstString(record.outcome);
  const languageRaw = firstString(record.language);
  const sortByRaw = firstString(record.sortBy);
  const orderRaw = firstString(record.order);

  const pageSize = Math.min(
    parsePositiveInt(firstString(record.pageSize), DEFAULT_PAGE_SIZE),
    MAX_PAGE_SIZE,
  );

  return {
    search,
    outcome: outcomeRaw && isOutcome(outcomeRaw) ? outcomeRaw : undefined,
    language: languageRaw && isLanguage(languageRaw) ? languageRaw : undefined,
    from: parseIstDate(firstString(record.from)),
    to: parseIstDate(firstString(record.to)),
    sortBy: sortByRaw && isSortBy(sortByRaw) ? sortByRaw : "startTime",
    order: orderRaw && isOrder(orderRaw) ? orderRaw : "desc",
    page: parsePositiveInt(firstString(record.page), 1),
    pageSize,
  };
}

export function callFiltersToSearchParams(filters: CallFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.search) {
    params.set("search", filters.search);
  }
  if (filters.outcome) {
    params.set("outcome", filters.outcome);
  }
  if (filters.language) {
    params.set("language", filters.language);
  }
  if (filters.from) {
    params.set("from", filters.from);
  }
  if (filters.to) {
    params.set("to", filters.to);
  }
  if (filters.sortBy !== "startTime") {
    params.set("sortBy", filters.sortBy);
  }
  if (filters.order !== "desc") {
    params.set("order", filters.order);
  }
  if (filters.page !== 1) {
    params.set("page", String(filters.page));
  }
  if (filters.pageSize !== DEFAULT_PAGE_SIZE) {
    params.set("pageSize", String(filters.pageSize));
  }
  return params;
}

export function parseSearchParams(params: URLSearchParams): CallFilters {
  const query: Record<string, string> = {};
  params.forEach((value, key) => {
    query[key] = value;
  });
  return parseCallQuery(query);
}
