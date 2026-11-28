# AGENTS.md — gui

Everything an agent needs for this repo lives in the `.agents/` submodule
(github.com/srating-io/agents).

1. Read `.agents/AGENTS.md`: the always-on rules, then a skill by task.
2. Then `.agents/projects/gui/overview.md`: this repo's commands, layout and rules.

If `.agents/` is empty, run `git submodule update --init .agents`. Inside a worktree it is always
empty; read the main checkout's copy instead.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
