## 2026-01-31 - Missing Vite Entry Point
**Learning:** The project was missing the module script tag in `index.html`, which caused `vite build` to produce an empty build (no JS assets).
**Action:** Always check `index.html` for `<script type="module" src="/src/main.tsx">` (or similar) when working with Vite if the build seems broken or empty.
