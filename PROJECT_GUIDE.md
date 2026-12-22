# Project Development and Interview Guide

This guide explains how the dashboard is put together so you can describe it and make small changes confidently. Start with the request flow, then use the file map to find the code.

## 1. What the application does

The dashboard displays fictional clinic calls. Staff can search and filter the list, sort and paginate results, inspect a call in a routed drawer, view summary metrics, and export matching calls as CSV. A Socket.IO server creates synthetic calls periodically and tells connected browsers to refresh their current list.

There is no database. The server seeds 65 calls into memory at startup and adds live demo calls, up to a limit of 500. Restarting the server recreates the seed data.

## 2. Architecture and request flow

```text
Browser URL (filters, sort, page)
          |
          v
React page -> RTK Query -> Express /api/calls
    |                         |
    |                         +-> shared filter/sort -> in-memory calls
    |
    +-> Socket.IO client <----+ server emits call:new
          |                         |
          +-> invalidate list       +-> add generated call

Express serves client/dist and API from one port in production.
```

### List request

1. `useCallFilters` parses the browser query string. The URL is the source of truth, so refreshes and browser Back/Forward restore the view.
2. `CallsPage` passes those filters to the RTK Query `getCalls` endpoint.
3. Express parses and validates query values with the shared query parser.
4. `filterAndSortCalls` applies search, outcome, language, and inclusive IST date filters, then sorting.
5. The route computes summary values from all matching calls, slices one page, and responds with both.
6. The UI renders table/cards and summary cards. Clicking a call navigates to `/calls/:id` while retaining the list query.

### Live call

1. The server timer creates a call with `randomUUID`, adds it to the in-memory store, and emits `call:new`.
2. The one client socket dispatches RTK Query tag invalidation.
3. RTK Query refetches active list queries. The client never manually inserts a row.
4. The new ID is kept for 60 seconds for the New tag. If no matching row is on the current page, an informational notice is shown.
5. On socket reconnect, the list is invalidated to recover events missed while disconnected.

## 3. Phase-by-phase development

### Phase 1 — Project setup and shared types

The root `package.json` owns dependencies and scripts. `client`, `server`, and `shared` live in one TypeScript repository. `shared/types.ts` defines call, booking, filter, summary, response, and socket event shapes so client and server agree at compile time. `client/vite.config.ts` configures the React app and aliases `@shared`.

### Phase 2 — Seed data and API

`server/seed.ts` creates 65 fictional calls with valid outcome-dependent data. `server/store.ts` holds calls in memory. `server/callsRouter.ts` defines list, detail, and CSV routes. `shared/callQuery.ts` validates query values and serializes URL filters. `shared/filterCalls.ts` is the common filter/sort and summary implementation. `shared/*test.ts` checks parsing, phone/name search, IST day boundaries, sorting, and missed-call duration handling.

### Phase 3 — List and URL filters

`client/src/CallsPage.tsx` coordinates the list screen. `CallFiltersBar.tsx` renders controls and debounces text input. `CallsTable.tsx` renders server-sorted/paginated results. `useCallFilters.ts` reads and writes filter state in the URL rather than copying it into Redux. `api.ts` defines RTK Query endpoints, and `store.ts` registers the API reducer and middleware.

### Phase 4 — Call detail drawer

`client/src/App.tsx` declares the home and `/calls/:id` routes. `CallsPage.tsx` opens and closes the drawer while retaining the query string. `CallDetailDrawer.tsx` fetches one call and displays its metadata, optional booking, and transcript bubbles. Retry and not-found states are represented with Ant Design `Result`. `format.ts` converts times to IST and formats durations.

### Phase 5 — Live updates

`server/index.ts` creates synthetic calls at a randomized 15–20 second interval and broadcasts `call:new`. `server/store.ts` inserts them and caps the store at 500. `client/src/useCallSocket.ts` owns one Socket.IO client, cleans up event listeners, marks connection state, tracks recent IDs, and invalidates the call list on events and reconnect. `CallsPage.tsx` shows connection status and a notice for calls outside the visible results. `CallsTable.tsx` displays the temporary New tag.

### Phase 6 — Summary and CSV export

The list API summary is calculated over all filtered calls, not just one page. `CallsPage.tsx` renders the four cards and builds the export URL from the current filters and sort while removing page parameters. `server/csv.ts` formats IST dates, escapes CSV punctuation, prefixes formula-like content, and adds a UTF-8 BOM for spreadsheet compatibility.

### Phase 7 — Responsive UI and states

`CallsTable.tsx` watches the viewport and renders tappable call cards with a sort dropdown below 768px; wider screens use the sortable Ant Design table. `calls.css` contains shared and mobile styling. The list has loading, empty, and retryable error states. The detail drawer has loading and retryable error states and fills narrow screens.

### Phase 8 — Production and deployment

`npm run build` creates `client/dist`. `server/index.ts` serves that directory and routes non-API browser paths to `index.html` so direct links and refreshes work. `npm start` starts Express on `process.env.PORT` (or 3001 locally). Render can build the app and run this one server process.

## 4. File-by-file map

### Root files

| File | Purpose |
| --- | --- |
| `SPEC.md` | Assignment requirements and phase plan. |
| `README.md` | Setup, scripts, API, features, stack, and deployment quick start. |
| `PROJECT_GUIDE.md` | This architecture, phase, and interview guide. |
| `package.json` | Dependencies and dev, build, test, and start commands. |
| `package-lock.json` | Locked dependency versions for repeatable installs. |
| `tsconfig.json` | Strict shared TypeScript compiler settings. |
| `vitest.config.ts` | Vitest configuration. |
| `.gitignore` | Excludes dependencies, build output, and local files from Git. |

### Client

| File | Purpose |
| --- | --- |
| `client/index.html` | Browser document and React mount element. |
| `client/vite.config.ts` | Vite React plugin, `@shared` alias, dev server, and API/socket proxies. |
| `client/tsconfig.json` | Client-specific TypeScript settings. |
| `client/src/main.tsx` | Creates the React root and installs Redux, router, Ant Design, and CSS. |
| `client/src/App.tsx` | Declares dashboard and call-detail URL routes. |
| `client/src/CallsPage.tsx` | Composes filters, summary, export, list, socket status, and drawer. |
| `client/src/CallsTable.tsx` | Desktop table and mobile card list, sort, pagination, and row actions. |
| `client/src/CallFiltersBar.tsx` | Search, outcome, language, and date range controls. |
| `client/src/CallDetailDrawer.tsx` | Fetches and displays selected call, booking, transcript, and error states. |
| `client/src/api.ts` | RTK Query endpoints, cache tags, and list invalidation helper. |
| `client/src/store.ts` | Configures Redux with the RTK Query reducer and middleware. |
| `client/src/useCallFilters.ts` | Parses and updates filters from the URL query string. |
| `client/src/useCallSocket.ts` | Owns Socket.IO lifecycle and live-call UI state. |
| `client/src/format.ts` | Formats ISO timestamps in IST and durations for display. |
| `client/src/calls.css` | Follow-up highlighting, transcript bubbles, and mobile styling. |
| `client/src/vite-env.d.ts` | Vite client type declarations. |

### Server

| File | Purpose |
| --- | --- |
| `server/index.ts` | Creates Express, HTTP, and Socket.IO servers; serves production UI; schedules live calls. |
| `server/callsRouter.ts` | Implements health-independent call API route handlers. |
| `server/parseQuery.ts` | Re-exports the shared call query parser for the server. |
| `server/seed.ts` | Builds fictional initial call data and language/outcome-specific transcripts. |
| `server/store.ts` | Owns the in-memory call array and lookup/add/cap behavior. |
| `server/csv.ts` | Produces safe, UTF-8-BOM CSV with IST timestamps. |
| `server/tsconfig.json` | Server TypeScript settings. |

### Shared

| File | Purpose |
| --- | --- |
| `shared/types.ts` | Shared data and socket event types. |
| `shared/dayjs.ts` | Configures Day.js UTC/timezone plugins and IST constant. |
| `shared/callQuery.ts` | Validates query values and converts filters to/from URL parameters. |
| `shared/filterCalls.ts` | Implements common filtering, sorting, and summary calculations. |
| `shared/callQuery.test.ts` | Tests safe defaults for invalid query input. |
| `shared/filterCalls.test.ts` | Tests filter, sort, date boundary, and summary behavior. |

## 5. Interview explanation

### A short project summary

“I built a full-stack call operations dashboard in TypeScript. The React client uses URL-backed filters and RTK Query to fetch paginated data from an Express API. The server seeds fictional call data in memory, applies shared filtering and IST date logic, and exposes CSV export. Socket.IO simulates live calls and triggers query invalidation so the UI refetches instead of maintaining a second manually edited list.”

### Design choices to explain

- **Why keep filters in the URL?** A filtered view can be bookmarked or shared, survives refresh, and participates in browser Back/Forward navigation.
- **Why use one shared filter function?** List results, summary, and export should agree about which calls match and how they are sorted.
- **Why invalidate on live events?** The server remains authoritative; RTK Query refetches using the current filters and page instead of duplicating query logic in the browser.
- **Why use UTC storage and IST display/filtering?** ISO timestamps are unambiguous in storage. Calendar date filters are interpreted in the clinic's IST timezone, including both boundary days.
- **Why is there no database?** This is a self-contained assignment demo. In-memory data is simple to inspect but resets on process restart and does not work across multiple instances.

### Safe workflow for a requested change

1. Find the relevant UI component, API route, shared function, or type using `rg`.
2. Update shared types first if the data contract changes.
3. Keep URL serialization, API parsing, and filtering consistent when adding a filter.
4. Run `npm test` for shared query/filter behavior and `npm run build` for the production client.
5. Manually check the browser, including a narrow viewport if the change affects layout.

Examples: a new call field starts in `shared/types.ts`, then seed data and detail/list UI. A new filter touches `shared/types.ts`, `shared/callQuery.ts`, `shared/filterCalls.ts`, the filter controls, and API query tests.

## 6. Render deployment walkthrough

1. Commit and push the project to a GitHub repository.
2. In Render, choose **New + → Web Service**, connect the repository, and select the branch.
3. Use the repository root as the service root directory.
4. Build command: `npm install && npm run build`.
5. Start command: `npm start`.
6. No environment variables are needed. Render sets `PORT` automatically.
7. Deploy and open the assigned URL. Confirm `/api/health` responds with `{ "ok": true }`, then open the dashboard, refresh a detail URL, and wait for a live call.

The production server serves the frontend and API from one origin, which also keeps Socket.IO on the same host. The app is a demo and has no authentication or persistent storage.
