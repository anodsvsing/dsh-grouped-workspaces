# Grouped Workspaces for DSH

DeepSeek Harness (DSH) plugin that adds a user-defined group layer above the sidebar workspace list, plus quick-access "pinned workspaces".

- **Groups**: a built-in default group plus any number of custom groups; supports collapsing, renaming, drag reordering and moving workspaces between groups.
- **Pinned workspaces**: choose **Pin workspace** (`关注工作区`) from a workspace's `⋯` menu. Pinned workspaces appear at the top of the sidebar. Clicking one opens its most recently updated **non-archived** session (or starts a new one if none is available).
- **Unpin**: use the `×` on the right of a pinned row. The workspace menu only offers the pin action, not a duplicate unpin entry.
- **Running indicator**: when any session in a pinned workspace (including sub-agents) is running, a spinner appears right after the workspace name. Long names are truncated with an ellipsis while the spinner keeps its space. Waiting for approval or an answer does not count as running.
- **Keyboard switching**: `Ctrl+↑` / `Ctrl+↓` cycle through pinned workspaces. While `Ctrl` is held the HUD only previews the selection; releasing `Ctrl` switches to the selected workspace. `Esc` cancels.
- **Groups & deletion**: empty groups are deleted immediately; deleting a non-empty group shows a confirmation with the workspace count and moves its workspaces into the default group.
- **Archives**: when the view option **Session filter** is set to **All sessions**, archived sessions are listed after active sessions inside each workspace.
- **Current state**: the current group name only gets the accent color when all groups are collapsed; the current workspace title gets the accent color, while session titles keep the original DSH styling.

The plugin embeds a modified copy of DSH's built-in `@deepseek-ai/dsh-client-ui-workspace` client implementation (version 0.2.2-rc.1, see `vendor/`). The group and pinned layers are added on top. Workspace-row behavior and everything below it (menus, timestamps, session limit, drag sorting, hover cards) intentionally follows the built-in implementation.

## Installation

Requirements: DSH with a compatible built-in workspace implementation. Currently verified against **DSH 0.2.2-rc.1**. Upgrading DSH may require re-syncing the vendored implementation; see below.

### Manual installation (recommended)

1. Clone the repository:

   ```powershell
   git clone https://github.com/anodsvsing/dsh-grouped-workspaces.git
   ```

2. In your profile's `package.json` (`<DSH_HOME>/profiles/<profile>/package.json`), add a local dependency (replace the path with your absolute path):

   ```json
   "@anodsvsing/dsh-grouped-workspaces": "link:D:/path/to/dsh-grouped-workspaces"
   ```

3. Add `"@anodsvsing/dsh-grouped-workspaces"` to `dsh.profile.bundles` in the same file.
4. Run `pnpm install` in the profile directory and **fully restart DSH**. Client bundles are discovered at host startup; refreshing the page is not enough.

### Installing through the plugin manager

If your DSH plugin manager supports installing a bundle from GitHub, install the repository URL. After installation, verify that `@anodsvsing/dsh-grouped-workspaces` appears in the bundle list and fully restart DSH.

### Uninstalling / rolling back

Remove `"@anodsvsing/dsh-grouped-workspaces"` from `dsh.profile.bundles` and restart. The plugin's patch re-enables the built-in `ui-workspace` row as part of the revert.

## Data and storage

- Groups, pinned workspace IDs and related data are stored in the browser's `localStorage` under `dsh.grouped-workspaces.v1`.
- View options such as grouping, ordering and the archived-session filter use DSH's built-in `dsh.workspace.view.v5`.
- Clearing site data or switching browsers loses groups and pinned workspaces.

## Development

```powershell
node --check client.js
node scripts/smoke.mjs
```

`scripts/smoke.mjs` loads `react` and other DSH dependencies from `%USERPROFILE%/.dsh/profiles/node_modules` by default. Set `DSH_HOME` to point at another DSH home directory, or set `DSH_MODULES_DIR` to point directly at a directory containing the required Node modules.

After changing `client.js`, restart the DSH host process. The client bundle URL includes a rev hash computed at startup; a page refresh alone will not reload it.

### Files

| File | Purpose |
|---|---|
| `client.js` | Browser half: embedded workspace-browser implementation plus the group/pin layers |
| `index.js` | Host half: empty `apply()` |
| `cordis.patch.yml` | Inserts this plugin and disables the built-in `ui-workspace` row |
| `package.json` | Plugin manifest (`dsh.bundle.patch`, `dsh.client`) |
| `vendor/` | Upstream 0.2.2 client bundle, README and MIT license |
| `scripts/smoke.mjs` | Module loading and registration-shape smoke test |
| `scripts/asar-extract.mjs` | Extracts one file from `app.asar` (helper for syncing the vendored implementation) |
| `scripts/asar-list.mjs` | Lists files inside `app.asar` |

## Relationship to the DSH version

`client.js` is based on DSH **0.2.2-rc.1**'s `@deepseek-ai/dsh-client-ui-workspace` client implementation (`vendor/ui-workspace-0.2.2.client.js`). Internal modules, slots and CSS-module class names can change between DSH versions. When upgrading DSH:

1. Use `scripts/asar-extract.mjs` to extract the corresponding file from the new `app.asar`.
2. Port the group/pin changes onto the new implementation.
3. Validate in a test profile before enabling it.

## Styling notes

- CSS injected by the group layer uses the `gw-` prefix to avoid conflicts with built-in classes.
- Two overrides of built-in styles are needed to fit the extra header icons. Keep them scoped to the `.GAkraW_*` classes:
  `.GAkraW_sectionLabel { max-width: 34% }` and `.GAkraW_headerActions:not(.GAkraW_headerActionsHidden) { max-width: 120px }`.
- Do not change these back to global attribute selectors such as `[class*=...]`: other components (for example the conversation header) can share those class-name fragments and get clipped or pushed out of view.

## License and notices

- Project code: MIT, see `LICENSE`.
- `client.js` embeds and modifies MIT-licensed code from upstream `@deepseek-ai/dsh-client-ui-workspace` 0.2.2-rc.1. The upstream license is in `vendor/LICENSE`; provenance and modification notes are in `NOTICE.md`.
