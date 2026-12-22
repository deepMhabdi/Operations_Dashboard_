# Call Operations Dashboard

Live demo: <ADD_RENDER_URL>
Demo video: <ADD_VIDEO_URL>

A full stack demo dashboard for a clinic's AI voice assistant. All calls are fictional; the app uses no real AI, telephony provider, or database. It displays call outcomes and transcripts, supports filtering and reporting, and simulates new calls over Socket.IO.

## Features

- 65 seeded calls from the previous 14 days, with fictional names and phone numbers.
- Search, outcome and language filters, inclusive IST date range, sorting, pagination, and URL-backed view state.
- Summary cards for all filtered calls and CSV export with IST timestamps and a UTF-8 BOM for Excel.
- Call detail drawer with transcript and booking information.
- Responsive call cards on narrow screens.
- Simulated live calls every 15–20 seconds, connection status, and list refresh after reconnect.
- In-memory storage capped at 500 calls. Restarting the server resets the data.

## Tech stack

- React 18, strict TypeScript, Vite, Ant Design
- Redux Toolkit and RTK Query, React Router
- Socket.IO client and server
- Node.js, Express, `tsx`
- Day.js with UTC and timezone plugins
- Vitest

## Requirements and local setup

Install Node.js 20.19 or newer and npm, then run:

```bash
npm install
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` and `/socket.io` to the server on port 3001. Stop both processes with `Ctrl+C`.

```bash
npm test       # run Vitest tests
npm run build  # build client into client/dist
npm start      # serve built client and API on PORT (default 3001)
```

For production locally, run `npm run build` followed by `npm start`, then open <http://localhost:3001>.

## API and live event

- `GET /api/health` — health check.
- `GET /api/calls` — filtered, sorted, paginated calls and summary. Query: `search`, `outcome`, `language`, `from`, `to`, `sortBy`, `order`, `page`, `pageSize`.
- `GET /api/calls/export.csv` — all calls matching filters and sort, without pagination.
- `GET /api/calls/:id` — one call, or 404 when unknown.
- Socket.IO `call:new` — emitted when a simulated call is added.

Dates use `YYYY-MM-DD` IST calendar days and are inclusive. Search is case-insensitive for names and ignores spaces and `+` for phone numbers.

## Project layout

```text
client/    React app, UI, routing, API client, Vite config
server/    Express API, in-memory store, seed data, CSV, Socket.IO
shared/    Types, query parsing, IST filtering, tests
SPEC.md    Original assignment requirements and phase plan
```

See [PROJECT_GUIDE.md](PROJECT_GUIDE.md) for the phase-by-phase architecture and file guide, interview talking points, and deployment instructions.

## Deploy to Render

1. Push the repository to GitHub.
2. In Render, create a Web Service from the repository, using its root directory.
3. Set build command to `npm install --include=dev && npm run build`.
4. Set start command to `npm start`.
5. Set environment variables `NODE_ENV=production` and `NODE_VERSION=22`. Render supplies `PORT`; Express serves the client and API from the same service.
6. Open the generated URL. `/api/health` should return `{ "ok": true }`.

No environment variables are required. This demo is in-memory, so data resets after restart or redeploy, and multiple instances do not share calls. A production system needs persistent storage and appropriate authentication, validation, CORS, and logging.

## Design choices

- The URL query string is the single source of truth for filters, sort, and page.
- When a live call arrives, the current view is refetched instead of inserting a row. This keeps filters, sorting, pagination, and summary correct and avoids client-side duplicate insertion.
- Summary and CSV export are computed on the server using the same shared filter function.
- Dates are inclusive IST calendar days.
- The Socket.IO client reconnects automatically and refetches the list after reconnecting.

## AI tools used

Cursor was used to generate the initial implementation phase by phase from `SPEC.md`. Claude was used for code review, debugging, and deployment help. All generated code was reviewed and tested by me.

## Not finished / known limitations

- In-memory data resets on restart.
- Free Render hosting sleeps when idle, so the first load can be slow.
- There is no authentication.
- Live calls use generic transcripts.
- The JavaScript bundle is large and is not code-split.
- Automated tests are limited to filter logic; there are no UI tests.

## With one more week

- Add a persistent database.
- Add authentication and roles.
- Add UI and end-to-end tests with Playwright.
- Add code-splitting.
- Add server-side validation with a schema library.
- Make live-call generation richer.
- Run an accessibility audit.
- Add follow-up status per call.

## Tests

`npm test` runs shared query and filter tests, including IST date boundaries and summary behavior.
