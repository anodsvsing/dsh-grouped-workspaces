# Third-party notices

This plugin includes code derived from the DeepSeek Harness built-in workspace
browser plugin **`@deepseek-ai/dsh-client-ui-workspace` version `0.2.2-rc.1`**.

- Upstream license: MIT, Copyright (c) 2026 DeepSeek (see `vendor/LICENSE`).
- The original upstream client bundle is kept unmodified for reference at
  `vendor/ui-workspace-0.2.2.client.js`.
- `client.js` in the repository root is a modified copy of that bundle. The
  modifications add the user-defined group layer, the pinned/focused workspace
  area, `Ctrl+↑` / `Ctrl+↓` switching, archived-session ordering, and related UI
  changes on top of the built-in workspace browser.
- This project is not affiliated with or endorsed by DeepSeek.

When upgrading DeepSeek Harness, the vendored client bundle must be refreshed
from the matching DSH version and the local changes re-applied. See `README.md`.
