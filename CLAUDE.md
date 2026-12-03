# CLAUDE.md — Wishly

Context for Claude Code. Read this before making changes. `AGENTS.md` (from create-next-app) also applies.

## Product
Wishly (placeholder name, change in `src/lib/env.ts` → `APP_NAME`) is a universal wishlist app, mobile-first, UI in Argentine Spanish (voseo: "pegá", "compartila").
- A person signs in, picks a display name and a unique `@username` (their ID, used in `/u/username`).
- They create wishlists and add products by pasting a link from any store (Amazon, Mercado Libre, Zara...). The server scrapes title/image/price.
- They share the list via link, WhatsApp, Instagram story image, or their profile link in the bio.
- Guests reserve items ("Lo regalo yo") without an account. **The owner never sees reservations** (surprise is preserved).
- Inspired by Giftful (universal list, reserve without account), Elfster (hidden reservations, quantities), Throne (profile link for bio).

Owner: Daniela, full stack dev (Angular/TS, Java/.NET background). Prefers direct feedback and explanations of trade-offs.

## Stack
- Next.js 16.5 App Router, **Cache Components enabled** (`cacheComponents: true`), React 19, TypeScript
- Supabase: Postgres + Auth (email OTP code / magic link) + RLS. `@supabase/ssr`
- Tailwind CSS v4 (CSS-first config in `src/app/globals.css`), Zod for server action validation
- Fonts: system SF Pro on Apple devices, Inter fallback (`@fontsource-variable/inter`), Fraunces (SOFT axis, italic) for brand moments. Fonts are self-hosted via npm, not `next/font/google` (Google Fonts was blocked in the original build environment; switching back is fine).

## Commands
```bash
npm run dev          # local dev (needs .env.local, see .env.example)
npm run build
npm run lint
npm run typecheck    # run `npx next typegen` first if PageProps/LayoutProps types are missing
npm test             # Vitest: scraper parsing + anti-SSRF
npm run test:db      # runs all migrations in PGlite (real Postgres in WASM) + 26 RLS/RPC checks
```
Always run lint, typecheck, `npm test` and `npm run test:db` after changes to the respective areas.

## Structure
```
supabase/migrations/0001_init.sql          tables, RLS, RPCs (get_shared_wishlist, reserve_item, cancel_reservation)
supabase/migrations/0002_my_reservations.sql  RPC for the "Regalos" tab
supabase/tests/rls.test.mjs                DB security tests (add a case for every policy/RPC change)
src/proxy.ts                               Next 16 "proxy" (formerly middleware): refreshes session, guards /dashboard and /onboarding
src/lib/supabase/{server,client,proxy,anon}.ts
src/lib/scrape.ts                          parseProductHtml (pure, tested) + scrapeProduct (network)
src/lib/safe-fetch.ts                      SSRF-safe fetch (blocks private IPs, validates redirects, timeout, size cap)
src/lib/og.tsx                             OG image (1200x630) and Instagram story image (1080x1920) via next/og
src/lib/brand-icon.tsx                     app icon (icon.tsx / apple-icon.tsx), manifest.ts → installable PWA
src/app/actions.ts                         all Server Actions (profile, lists, items)
src/app/login, onboarding                  auth + choose @username
src/app/dashboard/                         logged-in app shell with floating TabBar
  page.tsx (Listas), gifts/ (Regalos), profile/ (Perfil), lists/[id]/ (editor with sheets)
src/app/l/[shareId]/                       public shared list (+ opengraph-image.tsx, story/route.ts)
src/app/u/[username]/                      public profile
src/components/                            Sheet, NavBar, TabBar, Avatar, ListCover, PublicHeader, icons, logo
```

## Data model and security (do not weaken)
- `profiles` (1:1 auth.users, `username` unique, regex `^[a-z0-9_.]{3,30}$`), `wishlists` (`share_id` 12 hex chars, `visibility`: private | unlisted | public), `items`, `reservations`.
- `unlisted` lists are NOT readable via RLS; they are only accessible through the `get_shared_wishlist(share_id)` security-definer RPC.
- `reservations` has no direct read access except `giver_user_id = auth.uid()`. Inserts/deletes only via `reserve_item` / `cancel_reservation` (uses `SELECT ... FOR UPDATE` to prevent double reservations).
- `get_shared_wishlist` returns `reserved_quantity = null` when the caller is the owner. The UI relies on this.
- Anonymous givers get a `cancel_token`, stored in localStorage (`wishly:reservations`).
- All security-definer functions use `set search_path = ''` and explicit grants.
- `/api/metadata` requires auth (otherwise it is an open proxy). Any server-side fetch of user-supplied URLs must go through `safeFetch`.

## Next.js 16 gotchas (learned the hard way)
- Cache Components: any page reading cookies/params must render that part inside `<Suspense>`. Pattern used everywhere: sync page component → `<Suspense fallback={skeleton}>` → async inner component.
- `src/lib/supabase/server.ts` calls `await io()` (from `next/cache`) after `cookies()`, because supabase-js reads `Date.now()` and Next errors otherwise. Keep it.
- Components using `usePathname`/`useSearchParams` (TabBar, NewListSheet) must also be inside Suspense.
- Mutations: Server Actions + `refresh()` from `next/cache`. "Close the sheet on success" is done inside the `useActionState` callback, not in a `useEffect` (lint rule `react-hooks/set-state-in-effect`).
- `notFound()` inside a streamed Suspense boundary returns HTTP 200 with the not-found UI (known PPR behavior).
- Bundled Next docs live in `node_modules/next/dist/docs/` — check them before assuming APIs from older versions.

## Design system: "Coquette glass" (iOS 26 structure + feminine aesthetic)
Tokens live in `@theme` in `src/app/globals.css`. Reuse utilities; don't hardcode new colors.
- Colors: `blush` (bg), `rose` (only strong accent, AA with white text), `rose-soft`, `lilac`/`lilac-soft`, `butter`, `mint` (reserved state), `ink`/`ink-2`/`ink-3` (labels), `sep`, `fill`.
- iOS patterns: large title (`large-title`) that collapses into NavBar small title on scroll; glass circular nav buttons; floating capsule TabBar (Listas / Regalos / Perfil) + separate circular "+" island; bottom `Sheet` for every create/edit/share flow (X top-left, swipe down, Escape, tap outside); inset grouped lists (`list-group` + `row` / `row-tap`); segmented controls; pill buttons (`btn-primary`, `btn-tinted`, `btn-gray`, `btn-plain`, `btn-lg`, `icon-btn`).
- Glass (`glass` utility, backdrop blur) is ONLY for navigation layers, never content (Apple HIG).
- Inputs are 17px minimum (prevents iOS zoom on focus). Use `field` / `field-label` or inline inputs inside `row`.
- Serif (`serif-soft`) only for brand moments: logo, hero, public list titles, empty states. Everything else is SF/Inter.
- The grouped-list utility is named `list-group`, NOT `group`. A custom `group` utility clashes with Tailwind's built-in `group` variant.
- Logo is a bow (`Bow` in `src/components/logo.tsx`). No emojis in the UI.
- Light mode only for now.
- TabBar "+" dispatches window events: `wishly:add-item` inside a list, `wishly:new-list` on /dashboard.

## Conventions
- UI copy in Argentine Spanish with voseo. Code comments in Spanish (existing style), identifiers in English.
- Product images use plain `<img>` (any store domain), not `next/image`.
- Validate every Server Action input with Zod. Errors are returned as `{ error }`, success as `{ ok: true }`.

## Code style (from Daniela)
- **Few, short comments.** Only comment the non-obvious *why* (a Next/Supabase quirk, a security reason). Never narrate what the code does, never write multi-line explanations or history ("antes esto hacía..."). One line is the default; if it needs a paragraph, it belongs in the commit message.
- **One component per file.** Route-specific components live next to their route (e.g. `dashboard/lists/[id]/share-sheet.tsx`); reusable ones go in `src/components/`. Keep following this split.

## Setup status
- `.env.local` points to a real Supabase project. `0001_init.sql` is applied; `0002_my_reservations.sql` still needs to be run.
- Default Supabase SMTP is still in use, so login codes hit the hourly email limit quickly. Custom SMTP (e.g. Resend), the `{{ .Token }}` Magic Link template and URL config are pending (see README.md).

## Known limitations / roadmap
- Owner could see reservations by opening her list in incognito (same as Elfster/Giftful). Possible option: hide reservations from everyone.
- No rate limiting on `reserve_item` → add Cloudflare Turnstile or per-IP limit before going public.
- Scraper runs in-app; `safeFetch` doesn't cover DNS rebinding. Move it to an isolated service for production.
- Amazon often blocks scraping (fallback: title from URL). Better coverage needs official APIs (Amazon PA-API, Mercado Libre API).
- Default Supabase SMTP has a very low hourly limit → configure custom SMTP.
- Next ideas: "Share to Wishly" from the phone (PWA Web Share Target), avatar upload (Supabase Storage), drag-and-drop reorder, "ya lo recibí", follow friends' lists, event reminders, price-drop alerts, affiliate links as business model, dark mode.
