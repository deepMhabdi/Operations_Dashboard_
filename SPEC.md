# Project: Call Operations Dashboard

You are a senior full-stack TypeScript developer. Build this with me. It is a hiring
assignment and I must be able to explain every line, so prefer simple, readable code
over clever abstractions.

## Context
A clinic's AI voice agent answers calls (timings, bookings, simple questions) and hands
off to a human when it cannot help. Staff need one screen to see each call, spot calls
needing follow-up, and export a report. All data is made up. No real AI or telephony.

## Stack
- Client: React 18, TypeScript (strict), Vite, Ant Design, Redux Toolkit + RTK Query,
  React Router, socket.io-client, dayjs (utc and timezone plugins)
- Server: Node.js, Express, Socket.IO, TypeScript run with tsx
- One repo with one package.json: /client, /server, /shared (types used by both)
- Use current stable, mutually compatible versions. No database, in-memory data.
- `npm install && npm run dev` must start everything. In production, Express serves
  the built client and the API from one port (process.env.PORT).

## Data model
Call: id, callerName, callerNumber, startTime (ISO UTC), durationSec,
language (english | hindi | marathi), outcome (booked | answered | handed_off | missed),
transcript [{ speaker: agent | caller, text }], booking? { patientName, service,
doctorName, appointmentTime }
- Seed 65 calls with made-up names and obviously fake numbers, spread over the last
  14 days relative to now.
- booking exists only when outcome is booked. Missed calls have duration 0 and an
  empty transcript. Transcripts match the call's language and outcome.

## API (all under /api)
- GET /api/calls?search&outcome&language&from&to&sortBy=startTime|durationSec
  &order=asc|desc&page&pageSize
  Returns { items, total, page, pageSize, summary }.
  summary = { totalCalls, bookings, handedOffPercent, avgDurationSec }, computed over
  ALL filtered calls, not only the current page. Exclude missed calls from the average.
- GET /api/calls/export.csv with the same filters and sort, no pagination. Declare it
  before /api/calls/:id.
- GET /api/calls/:id, with 404 for unknown ids.
- Use ONE shared filter-and-sort function for list, summary and export.
- Validate query params and fall back to safe defaults.
- from and to are YYYY-MM-DD calendar days in IST (+05:30), both inclusive.
- Search is case-insensitive on name, and matches numbers ignoring spaces and "+".

## Live updates
- Every 15-20 seconds (random) the server creates a call with a unique id
  (crypto.randomUUID), stores it, and emits "call:new". Keep at most 500 calls.
- One socket instance on the client, listeners cleaned up properly.
- On "call:new": invalidate the RTK Query list tag so the current view refetches.
  Do not insert rows manually. Store the id to show a "New" tag for 60 seconds.
- If the new call is not visible under the current filters or page, show a small notice.
- Show a Connected / Reconnecting indicator. After reconnect, refetch to recover
  missed calls.

## UI
- Summary cards on top for the current filters: total calls, bookings, % handed off,
  average duration.
- Filters: search (debounced 300ms), outcome, language, date range.
- Table sortable by time and duration, with server-side pagination.
- Highlight handed_off and missed calls as needing follow-up.
- Row click opens a drawer at route /calls/:id, preserving the query string. It shows
  the transcript as chat bubbles (agent left, caller right), outcome, duration and
  booking. A direct link or refresh on that route must work.
- Below 768px show cards instead of the table, with a sort dropdown; drawer full width.
- Clear loading, empty and error (with Retry) states, for both list and detail.
- Show all times in IST.

## URL state
The URL query string is the single source of truth for filters, sort, page and pageSize.
Do not copy it into Redux. Changing any filter or sort resets page to 1. Handle refresh,
shared links, Back/Forward, invalid values and a page number beyond the last page.

## Export
CSV of the whole filtered list, times in IST, with a UTF-8 BOM so Hindi and Marathi
display in Excel. Escape commas, quotes and newlines, and guard against CSV formula
injection without breaking phone numbers.

## Code quality
No `any`. Small components, custom hooks for URL filters and the socket. Comments only
where the reason is not obvious. Add a few tests (Vitest) for the filter function,
including IST date boundaries.

## Phases
Do ONE phase at a time. After each, list the files changed, explain how it works in
plain English, tell me how to test it, then STOP and wait.
1. Project setup, shared types, scripts
2. Seed data, API, filter function, tests
3. List page: table, filters, sorting, pagination, URL state
4. Call detail drawer
5. Live updates and connection status
6. Summary cards and CSV export
7. Mobile layout and loading/empty/error states
8. Production build, Render deployment, README