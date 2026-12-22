export type Language = "english" | "hindi" | "marathi";

export type Outcome = "booked" | "answered" | "handed_off" | "missed";

export type Speaker = "agent" | "caller";

export interface TranscriptLine {
  speaker: Speaker;
  text: string;
}

export interface Booking {
  patientName: string;
  service: string;
  doctorName: string;
  appointmentTime: string;
}

export interface Call {
  id: string;
  callerName: string;
  callerNumber: string;
  startTime: string;
  durationSec: number;
  language: Language;
  outcome: Outcome;
  transcript: TranscriptLine[];
  booking?: Booking;
}

export type SortBy = "startTime" | "durationSec";

export type SortOrder = "asc" | "desc";

export interface CallFilters {
  search?: string;
  outcome?: Outcome;
  language?: Language;
  from?: string;
  to?: string;
  sortBy: SortBy;
  order: SortOrder;
  page: number;
  pageSize: number;
}

export interface CallSummary {
  totalCalls: number;
  bookings: number;
  handedOffPercent: number;
  avgDurationSec: number;
}

export interface CallListResponse {
  items: Call[];
  total: number;
  page: number;
  pageSize: number;
  summary: CallSummary;
}

export interface ServerToClientEvents {
  "call:new": (call: Call) => void;
}

export interface ClientToServerEvents {}
