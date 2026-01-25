## 2024-05-22 - [Fixed Missing Vite Entry Point]
**Learning:** Vite builds fail silently (producing only HTML without JS) if `index.html` lacks the `<script type="module" src="...">` tag.
**Action:** Always check `index.html` for valid entry points when diagnosing build issues in Vite projects.

## 2024-05-22 - [Route-based Code Splitting]
**Learning:** Lazy loading route components reduced initial bundle size from ~900KB (estimated) to ~250KB for the main chunk.
**Action:** Implement `React.lazy` for top-level routes by default in React SPAs.
