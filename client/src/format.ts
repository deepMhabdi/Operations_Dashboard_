import { dayjs, IST } from "@shared/dayjs";

export function formatIst(iso: string): string {
  return dayjs.utc(iso).tz(IST).format("DD MMM YYYY, HH:mm");
}

export function formatDuration(durationSec: number): string {
  const minutes = Math.floor(durationSec / 60);
  const seconds = durationSec % 60;
  if (minutes === 0) {
    return `${seconds}s`;
  }
  return `${minutes}m ${seconds}s`;
}
