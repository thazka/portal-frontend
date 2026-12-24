<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Quality bar

Code must be robust, clean, performant, scalable, maintainable and production ready.

- `pnpm check` must report 0 problems before a change is called done. It runs the TypeScript, Next.js and Tailwind
  editor diagnostics, which `pnpm typecheck` and `pnpm build` do not all show.
- `"use client"` marks the boundary only: put it on components a server component renders. A component with
  function props that only client components import does not get the directive.
- Every indexable public page sets `alternates.canonical`.
