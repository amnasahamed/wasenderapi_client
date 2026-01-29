## 2024-05-22 - Route-Based Code Splitting & Defensive Coding
**Learning:** Lazy loading route components exposed a crash in `geminiService` because it initialized immediately upon module import, assuming `process.env.API_KEY` existed. In a code-split app, these errors might only appear when navigating to the specific route, making them harder to catch during initial load.
**Action:** Always ensure services with side-effects (like reading env vars or connecting to APIs) have fallbacks or lazy initialization to prevent crashing the app when their dependent modules are loaded.

## 2024-05-22 - Vite Entry Point Missing
**Learning:** `index.html` was missing the `<script type="module" src="/index.tsx"></script>` tag. Vite requires this to find the entry point. Without it, `npm run build` succeeds but produces an empty build (only HTML), leading to confusion about why chunks aren't generated.
**Action:** Check `index.html` for the entry point script tag if the build output seems suspiciously small or empty.
