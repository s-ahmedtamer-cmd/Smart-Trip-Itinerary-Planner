# Smart Trip & Itinerary Planner

An offline-first React single-page application for planning trips, organizing activities by day, tracking estimated spend, and testing optimistic synchronization behavior.

## Requirements
- Node.js 20 or newer
- npm

## Setup
```bash
npm install
npm run dev
```

## Available scripts
```bash
npm run dev
npm run build
npm run lint
npm run preview
npm run seed
```

## Features
- Day and activity create, read, update, archive, and delete workflows.
- Real-time day and trip duration and cost rollups, with an overpacked warning after 720 minutes.
- Search and category filters synchronized with URL query parameters.
- HTML5 drag and drop between day columns.
- Local persistence through localStorage and offline mutation queue.
- Simulated asynchronous API responses, latency, HTTP 500 rollback, and HTTP 409 conflict comparison.
- Undo/redo, keyboard shortcuts, theme and currency preferences.
- Lazy-loaded activity and conflict dialogs, memoized cards, and 30-item day windowing.

## Seed 500+ activities
Run `npm run seed`. This creates `seed-data.json` with 520 activities across six days. In the browser developer console, run:
```js
const response = await fetch('/seed-data.json')
const data = await response.json()
localStorage.setItem('smart-trip-planner-v1', JSON.stringify(data))
location.reload()
```
For this URL to be served by Vite, place the generated file in `public/seed-data.json` or copy it there before starting the dev server.

## Architecture
The component tree starts at `App`, which composes the global `Header`, `Toolbar`, and `ItineraryBoard`. The board renders one `DayColumn` per active day, and each column renders memoized `ActivityCard` items. Activity creation and editing use a lazy-loaded `ActivityDetailModal`; conflict handling uses a separate lazy-loaded `ConflictModal`. `ConfirmDialog`, `Toast`, and `ErrorBoundary` provide destructive-action confirmation, status feedback, and recovery from rendering errors. `InlineEditor` handles quick day renaming without opening a full dialog.

All persistent trip information is held in `TripProvider` and changed only by actions dispatched to `tripReducer`. The provider exposes trip state, preferences, notification handling, conflict state, and queue flushing. The reducer creates immutable state transitions for day and activity operations, and records prior snapshots for multi-level undo and redo. Stable UUID v4 identifiers are generated with `crypto.randomUUID`, so moving or filtering an activity does not change its identity. Each day and activity also carries a version and `lastModifiedAt` timestamp for synchronization metadata.

The browser URL is a representation of the current view, not part of the saved trip model. Search text and category selection are initialized from `URLSearchParams`; an effect updates the query string when filters change. This means a copied URL can reopen the same filtered view without changing the underlying itinerary. Theme and currency are transient display preferences persisted separately from trip content.

The app writes trip data to localStorage and queues mutations for asynchronous mock synchronization. The interface updates immediately after a reducer action, while the mock API simulates latency. Successful responses clear queued mutations. A simulated HTTP 500 triggers a rollback and an error toast. A simulated HTTP 409 opens a comparison dialog that highlights differing fields and lets the user keep the local draft or apply the server version. The queue is flushed when the browser reconnects and on a 45-second interval. This mock service is deliberately local and does not represent a production backend or a real MSW worker.

Performance work focuses on the activity board, where repeated card rendering and large lists can become expensive. `ActivityCard` uses `React.memo`; day totals and filtered activities use `useMemo`; dialogs are code-split with `React.lazy`; and columns with more than 30 activities expose a 30-item window. The seed script creates 520 records for repeatable manual profiling. A debugging challenge is preserving drag-and-drop identity while a filtered view changes list positions. The implementation transfers each activity's UUID through the HTML5 drag data payload, then moves the matching entity by ID instead of treating a visual index as its identity.

## Engineering trade-offs and limitations
The assignment requests MSW request handlers; this project supplies a deterministic mock API adapter with the same latency and error-testing controls instead of installing and registering the MSW runtime. The local adapter keeps the project dependency-light and makes the required success, 500, and 409 flows easy to demonstrate, but it is not a literal MSW integration. The 30-item window is custom pagination-style windowing rather than a continuously scrolling virtual list. The accessibility report is a manual checklist and must be supplemented with a real axe-core or Lighthouse run. The performance analysis describes expected bottlenecks; attach actual profiler evidence from the evaluation machine. Currency conversion uses fixed illustrative rates and is not a live exchange-rate feed.

## Before submission
1. Run `npm run lint` and `npm run build` locally.
2. Run axe DevTools or Lighthouse and update `docs/accessibility-audit.md` with the real results.
3. Capture the requested performance trace with 520 seeded activities.
4. Capture the production build output showing lazy-loaded chunks.
5. Initialize Git and create atomic commits for the implementation stages.
