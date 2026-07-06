<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Purpose

This file provides concise guidance for AI coding agents working on this repository. Keep instructions minimal and link to canonical docs when appropriate.

## Quick Links

- Project README: [README.md](README.md)
- Prisma schema & migrations: [prisma/schema.prisma](prisma/schema.prisma)

## Common Tasks & Commands

- Install: `npm install`
- Dev server: `npm run dev`
- Migrations (local dev): `npx prisma migrate dev`

Only run commands that are safe in a developer environment. Avoid running destructive production operations.

## Conventions & Notes for Agents

- This repo uses Next.js App Router (Next.js 14). Check `node_modules/next/dist/docs/` for framework differences.
- TypeScript is the language of the codebase; prefer type-safe edits and update types when changing public interfaces.
- Database changes should include Prisma schema updates and migrations. Run migrations locally only after ensuring schema changes are valid.
- When adding or modifying API routes, mirror existing patterns in `src/app/api/` for route structure and error handling.
- Preserve existing docs — link to them rather than copying long sections here.

## When to Create/Update Agent Files

- Add further `AGENTS.md` sections or new skill files when an area has recurring complexity (e.g., tests, infra, migrations, or monorepo patterns).
- Prefer a small, targeted skill file for repetitive automation (format: `skills/<name>.md`).

---

If you need broader instructions (frontend vs backend vs infra), ask and I will add focused guidance.
