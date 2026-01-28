## 2024-05-22 - [Vite Entry Point Verification]
**Learning:** Always verify `index.html` includes the entry script (`<script type="module" src="/index.tsx"></script>`) in Vite projects. Missing this prevents build artifacts from being generated correctly, making verification of optimizations like code splitting impossible.
**Action:** When working with Vite, `cat index.html` immediately to verify the entry point exists before running build commands.
