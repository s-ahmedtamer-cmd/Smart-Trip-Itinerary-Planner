# Performance testing and analysis

## Test dataset
Use `npm run seed` to generate 520 realistic activity records across six day columns. The script writes `seed-data.json`; load that object into the `smart-trip-planner-v1` localStorage key to run the large-data scenario.

## Applied optimizations
- `ActivityCard` is wrapped in `React.memo` so unchanged cards can skip rendering when their props remain stable.
- Day rollups and filtered activity lists are derived with `useMemo`.
- Event handlers used by the board are grouped through memoized action objects where practical.
- Activity details and conflict dialogs are split into separate lazy-loaded chunks.
- A day with more than 30 cards displays a 30-card window with Previous/Next controls.

## 150–250 word analysis
The most expensive interaction in an itinerary board is updating a single activity while many sibling cards are visible. Without memoization, changing one card can cause every card in the same board to render again, and repeated filtering or total calculations can add work to each render. The implementation reduces this cost by deriving filtered activities and day totals with memoized selectors and by wrapping the activity card in React.memo. The day column also limits the visible set to 30 cards when its activity count exceeds the threshold, so the browser does not need to create hundreds of card elements at once. Activity details and conflict resolution are loaded only when needed through React.lazy and Suspense, reducing the initial application bundle. A practical debugging challenge is keeping the card's drag-and-drop identity stable while filtering changes the visible list. The solution uses stable UUID identifiers for each activity and passes the identifier through the HTML5 dataTransfer API rather than relying on a displayed array index. For final evidence, record a Chrome Performance trace with the seeded data, export a React Profiler session or screenshot, and compare the interaction before and after memoization. Actual measurements must be captured on the machine used for evaluation.

## Evidence to attach
- Chrome Performance trace or React Profiler export from the 520-activity scenario.
- Vite production build output showing separate lazy chunks for the two dialogs.
