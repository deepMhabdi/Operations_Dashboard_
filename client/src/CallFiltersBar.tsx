import { DatePicker, Input, Select, Space } from "antd";
import { useEffect, useState } from "react";
import { dayjs } from "@shared/dayjs";
import type { Dayjs } from "dayjs";
import type { CallFilters, Language, Outcome } from "@shared/types";
import type { CallFilterPatch } from "./useCallFilters";

const { RangePicker } = DatePicker;

const OUTCOMES: { value: Outcome; label: string }[] = [
  { value: "booked", label: "Booked" },
  { value: "answered", label: "Answered" },
  { value: "handed_off", label: "Handed off" },
  { value: "missed", label: "Missed" },
];

const LANGUAGES: { value: Language; label: string }[] = [
  { value: "english", label: "English" },
  { value: "hindi", label: "Hindi" },
  { value: "marathi", label: "Marathi" },
];

interface CallFiltersBarProps {
  filters: CallFilters;
  onChange: (patch: CallFilterPatch) => void;
}

export function CallFiltersBar({ filters, onChange }: CallFiltersBarProps) {
  const [searchText, setSearchText] = useState(filters.search ?? "");

  useEffect(() => {
    setSearchText(filters.search ?? "");
  }, [filters.search]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const next = searchText.trim();
      if (next !== (filters.search ?? "")) {
        onChange({ search: next || undefined });
      }
    }, 300);
    return () => window.clearTimeout(handle);
  }, [searchText, filters.search, onChange]);

  const rangeValue =
    filters.from && filters.to
      ? ([dayjs(filters.from), dayjs(filters.to)] as [Dayjs, Dayjs])
      : null;

  return (
    <Space wrap>
      <Input.Search
        allowClear
        placeholder="Name or number"
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
        style={{ width: 220 }}
      />
      <Select
        allowClear
        placeholder="Outcome"
        options={OUTCOMES}
        value={filters.outcome}
        onChange={(outcome) => onChange({ outcome: outcome ?? undefined })}
        style={{ width: 160 }}
      />
      <Select
        allowClear
        placeholder="Language"
        options={LANGUAGES}
        value={filters.language}
        onChange={(language) => onChange({ language: language ?? undefined })}
        style={{ width: 140 }}
      />
      <RangePicker
        value={rangeValue}
        onChange={(dates) => {
          const [from, to] = dates ?? [];
          onChange({
            from: from ? from.format("YYYY-MM-DD") : undefined,
            to: to ? to.format("YYYY-MM-DD") : undefined,
          });
        }}
      />
    </Space>
  );
}
