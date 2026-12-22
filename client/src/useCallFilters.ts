import { useCallback, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  callFiltersToSearchParams,
  parseSearchParams,
} from "@shared/callQuery";
import type { CallFilters, Language, Outcome, SortBy, SortOrder } from "@shared/types";

export interface CallFilterPatch {
  search?: string;
  outcome?: Outcome;
  language?: Language;
  from?: string;
  to?: string;
  sortBy?: SortBy;
  order?: SortOrder;
  pageSize?: number;
}

export function useCallFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseSearchParams(params), [params]);

  const write = useCallback(
    (next: CallFilters, replace = false) => {
      setParams(callFiltersToSearchParams(next), { replace });
    },
    [setParams],
  );

  const updateFilters = useCallback(
    (patch: CallFilterPatch) => {
      write({ ...filters, ...patch, page: 1 });
    },
    [filters, write],
  );

  const setPage = useCallback(
    (page: number, pageSize = filters.pageSize, replace = false) => {
      const nextPage = pageSize === filters.pageSize ? page : 1;
      write({ ...filters, page: nextPage, pageSize }, replace);
    },
    [filters, write],
  );

  const setSort = useCallback(
    (sortBy: SortBy, order: SortOrder) => {
      write({ ...filters, sortBy, order, page: 1 });
    },
    [filters, write],
  );

  useEffect(() => {
    const canonical = callFiltersToSearchParams(filters).toString();
    if (params.toString() !== canonical) {
      setParams(canonical, { replace: true });
    }
  }, [filters, params, setParams]);

  return { filters, updateFilters, setPage, setSort };
}
