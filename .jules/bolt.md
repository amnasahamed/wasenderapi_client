## 2024-05-22 - Missing Entry Point in Index.html
**Learning:** The `index.html` file was missing the module script tag for `/index.tsx`, causing the application to fail to load (blank screen) during development. Vite requires this entry point to be explicitly defined in the HTML.
**Action:** Always verify `index.html` includes the correct entry point script (`<script type="module" src="/index.tsx"></script>`) when troubleshooting blank page issues in Vite projects.
