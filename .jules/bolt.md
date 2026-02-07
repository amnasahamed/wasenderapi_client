## 2024-05-23 - Missing Entry Point & Bundle Size
**Learning:** The codebase was missing the critical `<script type="module" src="/index.tsx"></script>` in `index.html`, making the app unbootable. Furthermore, all route components were statically imported in `App.tsx`, causing a large initial bundle size even for simple routes.
**Action:** Always verify `index.html` includes the correct entry point script for Vite projects. Implement `React.lazy` for route components early to prevent initial load bottlenecks.
