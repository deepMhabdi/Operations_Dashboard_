import { dayjs, IST } from "../shared/dayjs";
import type { Call } from "../shared/types";

const HEADER = [
  "id",
  "callerName",
  "callerNumber",
  "startTimeIST",
  "durationSec",
  "language",
  "outcome",
  "patientName",
  "service",
  "doctorName",
  "appointmentTimeIST",
];

function formatIst(iso: string): string {
  return dayjs.utc(iso).tz(IST).format("YYYY-MM-DD HH:mm:ss");
}

function csvCell(value: string): string {
  let next = value;
  // Prefix formula-like cells. Leave leading "+" alone so phone numbers stay intact.
  if (/^[= @\t\r-]/.test(next)) {
    next = `'${next}`;
  }
  if (/[",\n\r]/.test(next)) {
    return `"${next.replaceAll('"', '""')}"`;
  }
  return next;
}

export function callsToCsv(calls: Call[]): string {
  const lines = [
    HEADER.join(","),
    ...calls.map((call) => {
      const booking = call.booking;
      const fields = [
        call.id,
        call.callerName,
        call.callerNumber,
        formatIst(call.startTime),
        String(call.durationSec),
        call.language,
        call.outcome,
        booking?.patientName ?? "",
        booking?.service ?? "",
        booking?.doctorName ?? "",
        booking ? formatIst(booking.appointmentTime) : "",
      ];
      return fields.map(csvCell).join(",");
    }),
  ];

  return `\uFEFF${lines.join("\n")}`;
}
