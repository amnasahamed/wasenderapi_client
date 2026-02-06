## 2025-02-14 - Inbox Input Latency
**Learning:** Inline mapping of list items in the `Inbox` component caused the entire chat and message list to re-render on every keystroke (`inputText` state update).
**Action:** Always extract list items (chats, messages) into separate `React.memo` components in interactive views like chat interfaces.

## 2025-02-14 - Environment Variable Crash
**Learning:** `geminiService` initializes `GoogleGenAI` at the module level using `process.env.API_KEY`. If this env var is missing (undefined), the app crashes immediately on load.
**Action:** Ensure `vite.config.ts` provides a fallback value for critical env vars in `define`, or initialize services lazily/inside try-catch blocks.
