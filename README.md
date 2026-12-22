# Call Operations Dashboard

Live demo: [LIVE LINK](https://operations-dashboard-c2v3.onrender.com)  

A full-stack dashboard for reviewing calls handled by a fictional clinic voice assistant. The project is a hiring-assignment demonstration: all names, numbers, bookings, and transcripts are made up. It does not connect to real patients, telephony, or an AI service.

## What it does

- Starts with 65 fictional calls spread over the previous 14 days.
- Searches callers by name or phone number and filters by outcome, language, and inclusive IST date range.
- Sorts and paginates results, with filter and page state stored in the URL.
- Shows call details, transcript, and booking information in a route-backed drawer.
- Displays summary metrics for the filtered result set and exports those results as CSV.
- Simulates live calls every 15–20 seconds through Socket.IO. The list refetches when a call arrives or the connection reconnects.
- Switches to call cards on narrow screens.

## Technology

| Area | Tools |
| --- | --- |
| Front end | React 18, TypeScript, Vite, Ant Design |
| State and data fetching | Redux Toolkit, RTK Query, React Router |
| Live updates | Socket.IO client and server |
| Back end | Node.js, Express 5, `tsx` |
| Dates | Day.js with UTC and timezone plugins |
| Tests | Vitest |
| Hosting | Render Web Service, free instance |

## Run locally

Install Node.js 20.19 or newer and npm. From the repository root:

```bash
npm install
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` and `/socket.io` to the Express server on port 3001. Stop the client and server with `Ctrl+C`.

Other commands:

```bash
npm test       # run the Vitest suite
npm run build  # create client/dist for production
npm start      # start the production server on PORT, default 3001
```

To run the production build locally, use `npm run build`, then `npm start`, and open <http://localhost:3001>.

## API

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | Health check. |
| `GET /api/calls` | Filtered, sorted, paginated calls and summary. |
| `GET /api/calls/:id` | One call, or 404 if it does not exist. |
| `GET /api/calls/export.csv` | All filtered and sorted calls, without pagination. |

The list and export accept `search`, `outcome`, `language`, `from`, `to`, `sortBy`, and `order`; the list also accepts `page` and `pageSize`. `from` and `to` use inclusive `YYYY-MM-DD` IST calendar days. Search ignores spaces and `+` when matching phone numbers.

The server emits a Socket.IO `call:new` event when it creates a simulated call.

## Design choices

- The URL query string is the source of truth for filters, sort order, and page. This supports refresh, shared links, and browser Back/Forward.
- On a live call, the client refetches the current view instead of inserting a row itself. Server filtering, sorting, pagination, and summary remain authoritative, and the client avoids duplicate insertion.
- The server computes the summary and CSV from the same shared filter and sort function used by the call list.
- Date ranges are inclusive IST calendar days while stored timestamps are ISO UTC.
- Socket.IO reconnects automatically. The client refetches the list after reconnecting to recover calls it may have missed.
- Calls are stored in memory and capped at 500. Restarting the server restores the seed data and clears generated calls.

## AI tools used

Cursor was used to generate the initial implementation phase by phase from `SPEC.md`. Claude was used for code review, debugging, and deployment guidance. OpenAI Codex was used to inspect and update the project, investigate issues, and prepare project documentation. I reviewed the generated changes and ran checks during development; the repository also includes a limited Vitest suite focused on shared query and filter behavior.

## Deployment on Render

This project is configured as one Render Web Service. Express serves both the built client and the API from the same service and port.

1. Push the repository to GitHub.
2. In Render, create a Web Service connected to the repository. Use the repository root.
3. Set the build command to `npm install --include=dev && npm run build`.
4. Set the start command to `npm start`.
5. Set `NODE_ENV` to `production` and `NODE_VERSION` to `22`. Render supplies `PORT`.
6. Deploy and open the assigned URL. `/api/health` should respond with `{ "ok": true }`.

The service uses Render's free instance. Free services can sleep while idle, so the first request after inactivity may take longer. The app has no database; data resets whenever the server restarts or redeploys. No authentication is implemented.

## Known limitations

- Data is in memory and resets on restart.
- Free Render hosting may sleep when idle, making the first load slow.
- There is no authentication or role management.
- Live calls use generic synthetic transcripts.
- The JavaScript bundle is large and is not code-split.
- Automated tests cover shared query and filter logic; UI and end-to-end tests are not included.


## Repository guide

```text
client/    React interface, routing, RTK Query, and Vite configuration
server/    Express routes, in-memory data, CSV generation, and Socket.IO
shared/    Shared types, query parsing, date-aware filtering, and tests
SPEC.md    Original assignment requirements and phase plan
```

See [PROJECT_GUIDE.md](PROJECT_GUIDE.md) for a phase-by-phase explanation of the implementation, file responsibilities, and interview talking points.
