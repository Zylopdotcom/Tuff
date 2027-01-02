# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

CodePath (https://tuff-pi.vercel.app) is a web app for people who want to learn programming but don't know where to start. EduBot, an AI mentor, picks a field and a first language with them; then the app teaches it with lessons, quizzes and code challenges that the AI checks. Teachers get classes with student accounts, a group chat, assignments and insights.

The app is in `codepath/`: run every command there, and paths below start there. The `package.json` and `node_modules/` in the repository root are unused leftovers.

## Commands

```bash
npm install
npm run dev                               # the site; it sends /api requests to the next command
node server.js                            # local stand-in for the Vercel functions in api/
npm run build                             # type check, then build
npm run lint
npm test                                  # all tests
npx vitest run src/lib/mastery.test.ts    # one file
npx vitest run -t "on the landing page"   # one test, by name
```

Login and AI need `.env.local` with `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and `ANTHROPIC_API_KEY` (and `GIPHY_API_KEY` for GIFs). Cloud containers don't have these: test login and AI on the branch's Vercel preview instead, opened with a share link from the Vercel tool `get_access_to_vercel_url`.

Tests cover logic only and run without a browser. Check changes to pages in a real browser, in phone and desktop size.

## How it fits together

**Pages.** `src/App.tsx` shows visitors the landing page without loading the account code. Everyone else gets `src/AccountApp.tsx`, which holds the login state and opens `Dashboard.tsx` (roles `learner` and `student`) or `TeacherDashboard.tsx` (role `teacher`). Routing is `src/lib/router.ts`, no library. A new page needs its name in `LEARNER_PAGES` or `TEACHER_PAGES` in `AccountApp.tsx` (otherwise it redirects away), and a menu item and a screen in the dashboard.

**AI.** Every call goes through `src/lib/ai.ts` to `api/chat.js`, which holds the key, limits sizes, and counts 250 requests per person per day in the database. Prompts are written in the app (`src/lib/levelAI.ts`, `src/lib/assignments.ts`, ...). EduBot's first conversation is the exception: visitors have no login, so its prompt stays on the server in `api/_edubot.js`.

**Progress.** The database decides it. The app calls functions such as `complete_level` (see `src/lib/progress.ts`); they award XP, badges, streaks and certificates and return the new profile. Signed-in users can only update their own `username`, `avatar_url`, `language` and `daily_goal`.

**Paths and lessons.** `src/data/languages.ts` defines the seven paths with their steps and levels. `src/data/lessons/<path id>.ts` has a lesson for every level, with three questions whose right answer is written first. `users.language` holds a path id, or a language name on old accounts: read it with `resolvePath()`. Changing a path or level also means changing:
- `src/data/landing.ts`, `api/_edubot.js`, and the table `private.curriculum`. `curriculum.test.ts` compares them, and reads the table's numbers from `20270101_server_side_progress.sql`, so update that file and the live table.
- Not covered by any test: `EDITORS` in `src/lib/assignments.ts`, `PathIcon.tsx`, the headline list in `Landing.tsx`, and `PATHS` in the `class-admin` function.

**Students.** They log in with a username and have no email. The Edge Function `class-admin` creates them for their teacher, with an internal address made from the username.

**Running code.** `src/lib/runner.ts` runs JavaScript and Python (Pyodide) in workers; HTML and React run in a sandboxed frame (`RunPanel.tsx`). The other languages can't run in the browser, so the AI only reads that code.

## Live services

- Vercel builds every push: `main` is the live site, every other branch gets a preview.
- There is one Supabase project. Previews and local development use the live database, with real people's accounts.
- `supabase/migrations/` is a record of changes, not something that runs. Apply a change with the Supabase tools and save the same SQL there. The files can't rebuild the database: `public.users` is older than they are.
- Vercel does not deploy `supabase/functions/class-admin`. Deploy it to Supabase after changing it.
- Name test accounts `zztest.<something>@example.com` and delete them afterwards in the app's settings. Supabase sends only about two emails an hour, so create them with SQL in `auth.users`: with a confirmed email, and empty text instead of null in the token columns, or login fails.

## Easy to break

- Every file in `api/` becomes a public address unless its name starts with `_`. Keep tests and helpers out of it.
- New tables need row level security and no access for `anon`: the app reads no tables before login.
- Load pages with `lazyPage()` (`src/lib/lazyPage.ts`), not React's `lazy()`, which shows its loading message for at least 0.3 s.
- Component files export only components and types (a lint rule).
- Styles are classes in `src/index.css` that use the theme's CSS variables; the landing page keeps its own in `Landing.tsx`. All themes are dark. The smallest text is 12px. Fields have 16px text on phones, or iPhones zoom in. Status colors (`#00ff88` good, `#ffb02e` warning, `#ff6b6b` bad) always come with an icon or a word.
- Animations that repeat only change `transform` and `opacity`. Entrances use keyframes with only a `from` and fill `backwards`, so nothing can stay hidden. Everything stops when `<html>` has `data-still` (`src/lib/motion.ts`). `<Burst big />` is fixed to the screen: keep it outside animated elements.

# Compact instructions

Keep the open request in the user's own words, what they approved, what was tested and what was not, and the state of the branch and its pull request. Leave out file contents, command output and pictures that can be read or made again.
