# AGENTS.md - Quiz App

See README.md for project background and features.

## Overview

Next.js 16 app with React 19, TypeScript, and MongoDB (Mongoose).
Single-package repository. Package manager: npm. Node 20.9 or newer.

## Setup

```bash
npm install
cp .env.example .env.local   # set MONGODB_URI
npm run dev
```

## Commands

```bash
npm run dev                  # Start dev server
npm run build                # Production build
npm run start                # Start production server
npm run lint                 # ESLint (next/core-web-vitals)
npm run typecheck            # TypeScript check: app, E2E and unit tests
npm test                     # Run all Vitest tests (single run)
npm test -- --coverage       # Run tests with coverage
npm run test:watch           # Vitest watch mode
npm run test:e2e             # Playwright E2E tests
npm run test:e2e:ui          # Playwright E2E with UI
npm run screenshots          # Every page at three sizes, light and dark, into screenshots/
```

Default verification before committing: `npm test && npm run lint && npm run typecheck && npm run test:e2e`

## Code Style

- Formatter: ESLint (`next/core-web-vitals`). No Prettier.
- Path aliases: `@/` → project root, `@/lib/` → `lib/`, `@/libs/` → `libs/`
- ES modules only. No CommonJS.
- Do not edit files under `.next/`, `node_modules/`, or `coverage/`.
- Match existing component patterns in `app/components/`.

## Testing

- **Framework**: Vitest with jsdom.
- **Database**: call `setupTestDatabase()` from `test/database.ts` for a temporary MongoDB. `vitest.setup.ts` makes `MONGODB_URI` unreachable, so unit tests cannot touch a real database.
- **Test real code**: call the real function and check its result. Fake only what sits outside the app (cookies, `next/cache`, navigation).
- **Pattern**: `*.test.ts` / `*.test.tsx` co-located with source.
- **Single test**: `npm test -- <file>` or `npm test -- -t "test name"`
- **Mocking**: Use `vi.mock()` with `vi.hoisted()` for shared mock factories. Do not use top-level variables in mock factories.
- **E2E**: Playwright, tests in `e2e/`. Browser: Edge. Builds the app and serves it on port 3100 with its own seeded, throwaway MongoDB and admin login (`e2e/setup/server.mjs`). `.env.local` is not used.
- **React 19**: "Not implemented: HTMLMediaElement pause()" warnings are safe to ignore.
- Use `act()` for React state updates. Use `findBy*` for async elements.

## PR / Commit Rules

- No direct pushes to `main`. Open a PR, and base it on `main`: a PR merged into another branch never reaches production.
- Branch naming: use descriptive kebab-case names (e.g., `feat/add-quiz-timer`, `fix/question-validation`).
- CI checks: `build` (tests with coverage, build, SonarCloud scan) and `checks` (lint, typecheck, E2E).
- SonarCloud project: `prshntshinde_quiz-app`.

## Security & Secrets

- Never commit `.env.local`, `.env`, or any file matching `.gitignore`.
- `MONGODB_URI` required in `.env.local`. Use `.env.example` as template.
- Do not log or echo secrets in scripts or tests.
- Do not run destructive commands (`rm -rf`, `git push --force`) without explicit instruction.

## Architecture Notes

- **App Router**: `app/`: pages, layouts, API routes.
- **Shared components**: `app/components/`
- **Server Actions**: `lib/actions/` (quiz.ts, questions.ts)
- **Utilities**: `lib/` and `libs/` (distinct directories, both aliased as `@/`)
- **Models**: `models/` (Mongoose schemas)
- **Types**: `types/` (TypeScript definitions)
- **E2E tests**: `e2e/` (Playwright)
- New pages go under `app/`. New API routes under `app/api/`. New shared components under `app/components/`.

## UI Changes

Read `docs/design-guidelines.md` before any UI change. It ends with a required check: real screenshots at computer, tablet and phone sizes.

## Working Rules

- **Stay in scope.** Every changed line traces to the request. Mention unrelated problems and dead code; leave them in place.
- **Ask when a request has more than one reading** and the choice changes the result.
- **When two patterns in the code conflict,** follow the newer or better-tested one and say which you left behind.
- **Write tests that fail when the rule they protect breaks,** not tests that only repeat the code.
- **Report what was skipped or not checked.** "Tests pass" means all of them ran.
