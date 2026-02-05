## 2026-02-05 - List Re-rendering on Input
**Learning:** `Inbox` component caused full list re-renders of both Chats and Messages on every keystroke because `inputText` state change triggered a parent re-render, and list items were not memoized.
**Action:** Always extract list items (like `ChatItem`, `MessageItem`) to `React.memo` components when the parent component manages high-frequency state like text input.
