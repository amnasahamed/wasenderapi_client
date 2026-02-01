## 2024-05-22 - [Route Bundling Bottleneck]
**Learning:** The application was bundling all route components (Inbox, Dashboard, etc.) into the main bundle, causing unnecessary code execution and download on initial load.
**Action:** Implement `React.lazy` and `Suspense` for all top-level route components to enable code splitting.
