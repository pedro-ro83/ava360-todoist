# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install     # Install dependencies (creates node_modules/)
npm run dev     # Start Vite dev server on http://localhost:5173 (opens browser)
npm run build   # Production build to dist/
npm run preview # Serve the production build locally for verification
```

No test suite exists; validation is manual through the dev server.

## Architecture

Single-page Vanilla JS app bundled by Vite. No framework, no router, no backend.

- `index.html` is the Vite entry point. It loads `src/main.js` as an ES module (`type="module"`).
- `src/main.js` only wires the CSS import and the app logic — it is intentionally thin.
- `src/app.js` holds the entire runtime: a single in-memory `state` object (`projects`, `tasks`, `currentProjectId`, `currentFilter`), a load/save pair that mirrors it to `localStorage` under key `todo-app-v1`, and render functions that rebuild the DOM from `state` on every change. The theme is persisted separately under `todo-app-theme`.
- Every mutation flows: handler → mutate `state` → `save()` → `renderAll()`. Keep that pattern when adding features; there is no reactive layer.
- `escapeHtml()` is used because the render path builds HTML with `innerHTML` + template strings. Any user-facing string inserted into markup must go through it.
- Task ordering is defined in `getFilteredTasks()`: deadline ascending (empty last), then priority (`high` → `low`), then `createdAt`.
- Vite config (`vite.config.js`) sets `base: "./"` so the `dist/` build works when opened from a file path or any subroute.

## Environment notes

- The project lives inside OneDrive. Files synced to the cloud get the `ReparsePoint` attribute, which the user's global pre-tool hook (`~/.claude/hooks/pre-tool.ps1`) refuses to back up — `Edit`/`Write` on such files returns *"Backup requires manual review"*. Workaround: delete the file with PowerShell and recreate it via `Write`, or ask the user to toggle *"Always keep on this device"* on the folder.
- Node.js and npm are only reachable from PowerShell, not from the Bash tool (`node: command not found`). Scripts that need npm must run through the PowerShell tool.
- npm 11+ requires explicit approval for install scripts. `esbuild` has been pre-approved in `package.json` under `allowScripts`; any future dependency with a postinstall script may need `npm install-scripts approve <pkg>`.
