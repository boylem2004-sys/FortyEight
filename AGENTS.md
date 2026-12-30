# AGENTS.md

The rules for working in this repo, for every AI tool and person. Read `STATUS.md` first for where things stand and what is next, then `PRD.md` for what we are building.

## Two people, two AI tools

Michael builds with Claude and Liam builds with ChatGPT (Codex). Both work in the same code, so both follow this one file. Codex reads `AGENTS.md` by itself. Claude Code reads `CLAUDE.md`, which loads this file.

- Put a new rule here, never only in `CLAUDE.md` or in one person's chat. The other tool can't see it there.
- Neither tool can see the other's chats. What the other one needs to know goes in `STATUS.md`.
- Before changing how something works, read the code and the tests around it, and `git log` for why it is that way. If it looks like the other person's choice, ask before undoing it.
- Copy the style of the files next to yours. Reuse what is in `apps/web/components/ui`, `apps/web/lib/hooks`, and `packages/core` before writing something new.

## Before you push

1. Run `pnpm install` once after cloning or pulling. It also turns on the git hooks in `.githooks`: each commit formats its files, and each push runs the type, lint, and unit checks. Never skip them with `--no-verify`.
2. Run `pnpm check`. It runs what GitHub runs: formatting, types, lint, unit tests, build, and browser tests. All of it has to pass. If you can't run part of it, say which part.
3. If you moved a page, renamed a button, or changed what a screen does, update the browser tests in `apps/web/e2e` in the same commit, and add one for anything new. A test that fails because the design changed gets updated. Never delete, skip, or loosen a test just to make it pass.
4. After pushing, look at the checks on the pull request. **Never merge while one is red or still running.** Fix it on the branch first.

Formatting is Prettier's job (`packages/config/prettier`): 2 spaces, double quotes, 100 characters a line. Don't pack several statements or CSS rules on one line, and don't format by hand. Run `pnpm format`.

## Keep STATUS.md current

Update `STATUS.md` yourself, without being asked, in the same commit as the work, whenever something in it changes: a phase or feature finished, a setting or key added, a decision made, a new to-do or known problem. Change the date, delete what is no longer true, and keep it to about one page. It describes the present, it is not a log. Never put secret values in it, only names and whether they are set.

## When the user moves to a new chat

When Michael or Liam says they are moving to a new chat or coding session, write a handoff before you answer. Do it every time, without being asked again:

1. Check the real state first: git branches, open pull requests, the live site, and which Vercel keys are set (names only). Don't go from memory of the chat.
2. Rewrite "Pick up here" at the top of `STATUS.md`: what was just finished, what is half done, the very next step and who does it, open questions, and anything learned that the code doesn't show. Replace the old one. Keep it under about 25 lines.
3. Update the rest of `STATUS.md`, and check off or add items in `TODO.md`.
4. Commit and push to their branch. A new chat starts from `main`, so offer a pull request, and tell them the handoff only shows up there once it is merged.

This repo is public. Never put secret values, email addresses, or private details in a handoff.

## Where code goes

- Business logic goes in `packages/core`. Components only render and call hooks.
- Every API input and output is a zod schema in `packages/core`. Route handlers parse input with it, and send output through `jsonOk(schema, data)` in `apps/web/lib/server/http.ts`.
- Never import server-only code (Supabase service role, provider keys, Anthropic, Stripe secret) into client components. Server modules start with `import "server-only"`.
- All API routes live under `/api/v1`. Do not break existing contracts; add `v2` instead.
- Auth works by cookie (web) or `Authorization: Bearer <supabase_jwt>` (mobile). Use `getAuthContext(request)` from `apps/web/lib/server/auth.ts`. It returns a client that acts as the user, so RLS applies.
- Every new table gets RLS policies in the same migration. Billing and usage tables are read-only for users.
- Keep provider calls behind the `Provider` interface (`packages/core/src/providers/types.ts`). Always go through the cache (once it exists).
- AI ranking may only return IDs from the candidate list it was given. `applyRanking` enforces this; do not bypass it.
- Write a Vitest test for any new function in `packages/core`. Tests for `apps/web/lib` are `*.test.mjs` files that `node --test` runs. `pnpm test` runs both.
- Prefer small PRs, one feature per branch.

## Branches and previews

The full workflow is in `README.md` under "Working together".

- `main` is the live site (Vercel production, https://forty-eight-eight.vercel.app). Never commit or push to `main` directly. Changes reach it only through a merged pull request.
- Michael works on the `michael` branch and Liam on the `liam` branch. Use the branch the user names. Before starting, merge the latest `origin/main` into it.
- Commit and push after each meaningful change so the branch preview updates. After pushing, give the user their preview link: `https://forty-eight-git-<branch>-boyle3.vercel.app`.
- Merge pull requests with a merge commit, never squash or rebase, and never delete the `michael` or `liam` branch.

## Package map

| Path                  | What it is                                                                                                                                |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core`       | Pure TypeScript: zod schemas, types, pipeline, providers, ranking. No React, no Node APIs, no DOM. Runs on web, server, and React Native. |
| `packages/api-client` | Typed fetch client for `/api/v1`. Takes `baseUrl` + `getToken`. Shared by web and mobile.                                                 |
| `packages/db`         | Generated Supabase types (`database.types.ts`, do not hand-edit) + query helpers.                                                         |
| `packages/config`     | Shared tsconfig, ESLint, Prettier, and the Tailwind theme (`tailwind/theme.css`).                                                         |
| `apps/web`            | Next.js 16 App Router. UI plus `/api/v1` route handlers.                                                                                  |
| `apps/mobile`         | Placeholder for the Expo app (Phase 6).                                                                                                   |
| `supabase/`           | CLI config and SQL migrations.                                                                                                            |

## Commands

```bash
pnpm dev          # web app on http://localhost:3000
pnpm check        # everything GitHub checks, in the same order
pnpm typecheck    # all packages
pnpm lint
pnpm test         # unit tests
pnpm test:e2e     # Playwright smoke tests (apps/web)
pnpm format       # Prettier
pnpm db:types     # regenerate packages/db/src/database.types.ts from local Supabase
```

`pnpm check` is the one to run before you push. See "Before you push" above.

## Conventions

- TypeScript strict, with `noUncheckedIndexedAccess`. Prefer `?? fallback` over `!`.
- Money is integer cents. Dates are `YYYY-MM-DD` strings in the user's time zone; instants are ISO strings. Use the helpers in `packages/core/src/dates.ts` (no date libraries).
- Model IDs come from env (`AI_MODEL_RANK`, `AI_MODEL_FAST`), never hardcoded.
- Client state that lives on the device (onboarding answers, recent plans) is Zustand with `persist`. Gate rendering on `useHydrated()` to avoid hydration mismatches.
- UI: Tailwind v4 + shadcn-style components in `apps/web/components/ui`. Use theme tokens (`bg-primary`, `text-muted-foreground`), not raw colors. Native form controls first; they are accessible for free.
- Accessibility: every input has a label, errors use `role="alert"` and `aria-describedby`, and pages have one `h1`.
