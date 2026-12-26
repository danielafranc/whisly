# CLAUDE.md — Wishly

Context for Claude Code. Read this before making changes. `AGENTS.md` (from create-next-app) also applies.

## Product
Wishly (placeholder name, change in `src/lib/env.ts` → `APP_NAME`) is a universal wishlist app, mobile-first, UI in Argentine Spanish (voseo: "pegá", "compartila").
- A person signs in, picks a display name and a unique `@username` (their ID, used in `/u/username`).
- **One list per person** ("Mis deseos"). Users never create or pick lists. They add wishes by pasting a link from any store (Amazon, Mercado Libre, Zara...). The server scrapes title/image/price.
- They share their list via `/u/username` (native share sheet / copy link), or an Instagram story image.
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
npm test             # Vitest: scraper parsing, anti-SSRF, and the pure logic in src/**/__tests__
npm run test:db      # runs all migrations in PGlite (real Postgres in WASM) + RLS/RPC/Storage checks (stubs auth/storage, mirrors Supabase default privileges)
npm run test:e2e     # Playwright, mobile Chromium, against `npm run dev` + the Supabase in .env.local (needs SUPABASE_SECRET_KEY in .env.e2e.local)
node e2e/summarize.mjs  # short summary of the last e2e run
```
Always run lint, typecheck, `npm test` and `npm run test:db` after changes to the respective areas. After changing a user-facing flow, run `npm run test:e2e` (or ask for the `e2e-tester` agent) and update the specs if copy/labels changed on purpose.

## Structure
```
supabase/migrations/0001_init.sql          tables, RLS, RPCs (get_shared_wishlist, reserve_item, cancel_reservation)
supabase/migrations/0002_my_reservations.sql  RPC for the "Regalos" tab
supabase/migrations/0003_wish_photos.sql   public Storage bucket `wish-photos` + policies (write/list/delete only in own `<uid>/` folder)
supabase/migrations/0004_restrict_my_reservations.sql  revokes anon EXECUTE on my_reservations()
supabase/migrations/0005_default_list_public.sql  data fix: makes the default list of pre-redesign accounts public
supabase/migrations/0006_item_limits.sql   anti-bot triggers: 500 items/list, 20 new items/min/owner (hidden `item_rate` table), 10 lists/owner
load/                                      k6 load test (bot hitting POST /rest/v1/items) + seed script; local Supabase only (load/README.md)
supabase/tests/rls.test.mjs                DB security tests (add a case for every policy/RPC change)
e2e/                                       Playwright end-to-end tests (see "E2E tests" below and e2e/README.md)
.claude/agents/e2e-tester.md               subagent that runs the e2e suite, reviews generated images/screenshots and diagnoses failures
.github/workflows/ci.yml                   CI on every PR and push to main: jobs "Checks" (lint, types, unit, db) and "E2E"
src/proxy.ts                               Next 16 "proxy" (formerly middleware): refreshes session, guards /dashboard and /onboarding
src/lib/supabase/{server,client,proxy,anon}.ts
src/lib/scraper/                           product page reading (see "Scraper" below)
  index.ts                                 scrapeProduct(url, fetchPage?) — network; fetcher injectable for tests
  parse-product.ts                         parseProductHtml (pure): title/price/store + best image
  json-ld.ts                               tolerant JSON-LD parser (repairs raw newlines, trailing commas, \')
  images.ts                                image candidates from every source + scoring/ranking
  blocked.ts                               detects anti-bot pages (Akamai, DataDome, Cloudflare, ML, Amazon...)
  url-title.ts, stores.ts, values.ts       title from URL slug, store names, price/URL/text helpers
src/lib/safe-fetch.ts                      SSRF-safe fetch (blocks private IPs, validates redirects, timeout, size cap)
src/lib/og.tsx                             OG image (1200x630) and Instagram story image (1080x1920) via next/og
src/lib/brand-icon.tsx                     app icon (icon.tsx / apple-icon.tsx), manifest.ts → installable PWA
src/lib/{auth,cn,format,validation}.ts     requireUser/requireProfile, class joiner, formatters, shared Zod helpers

src/app/                                   routes only: thin pages that compose feature components
  login, onboarding                        auth + choose @username
  dashboard/layout.tsx                     app shell: AddWishProvider + TabBar (+ island) + AddWishSheet
  dashboard/page.tsx (Mis deseos), profile/ (Perfil)
  l/[shareId]/                             shared list by share id (+ opengraph-image.tsx, story/route.ts)
  u/[username]/                            shared list by username (the link people share) (+ opengraph-image.tsx)

src/components/                            generic, domain-free building blocks
  ui/                                      pill/ (PillButton, PillLink), sheet/ (Sheet + hooks), PillField,
                                           TextAreaField, IconButton, IconChip, Orb, Avatar, ProductImage,
                                           ProductCard, icons
  brand/                                   BowMark, Wordmark, GiftBox (login illustration), DecorOrb
  navigation/                              TabBar, TabBarLink, tabs.ts
  layout/                                  ScreenHeader, ScrollEdge

src/features/<domain>/                     one folder per domain:
  actions.ts ("use server"), schema.ts (Zod), types.ts,
  data/ (server-only reads), lib/ (pure, tested), hooks/, components/
  wishes        own list: grid, add/edit sheets, wish form, default-list logic
  shared-list   guest view of a list + reservation flow
  sharing       ShareButton, StoryButton, LinkPill, URL helpers
  profile       Perfil tab + createProfile/updateProfile/signOut
  auth, onboarding, landing
```
Rules: a component has one job; anything stateful lives in a hook; pure logic goes in `lib/` with a test next to it in `__tests__/`; files in `data/` start with `import "server-only"`; `"use server"` files export only async functions (so schemas live in `schema.ts`).

## Data model and security (do not weaken)
- `profiles` (1:1 auth.users, `username` unique, regex `^[a-z0-9_.]{3,30}$`), `wishlists` (`share_id` 12 hex chars, `visibility`: private | unlisted | public), `items`, `reservations`.
- `unlisted` lists are NOT readable via RLS; they are only accessible through the `get_shared_wishlist(share_id)` security-definer RPC.
- `reservations` has no direct read access except `giver_user_id = auth.uid()`. Inserts/deletes only via `reserve_item` / `cancel_reservation` (uses `SELECT ... FOR UPDATE` to prevent double reservations).
- `get_shared_wishlist` returns `reserved_quantity = null` when the caller is the owner. The UI relies on this.
- Anonymous givers get a `cancel_token`, stored in localStorage (`wishly:reservations`).
- All security-definer functions use `set search_path = ''` and explicit grants.
- Abuse limits live in Postgres triggers (0006), not in Next: a signed-in bot can call PostgREST directly. They apply only when `auth.uid()` owns the list (others get the RLS error; service role skips them). `item_rate` has RLS on and no grants for anon/authenticated. `addWish` maps `item_limit`/`rate_limited` via `features/wishes/lib/wish-errors.ts`.
- `/api/metadata` requires auth (otherwise it is an open proxy). Any server-side fetch of user-supplied URLs must go through `safeFetch`.
- `safeFetch` decides with `isPublicIP` (`src/lib/public-ip.ts`), which compares bits with `net.BlockList`. Never match IPs as text: `new URL()` rewrites `[::ffff:127.0.0.1]` to `[::ffff:7f00:1]`, which slipped past the old regex. IPv6 is an allowlist (global unicast `2000::/3` only), so every IPv4-inside-IPv6 form (mapped, compatible, NAT64, 6to4, Teredo) is rejected.

## E2E tests
- Specs in `e2e/*.spec.ts` (test names and comments in Spanish), helpers in `e2e/support/`. Import `test`/`expect` from `support/fixtures`, not from `@playwright/test`: it adds `users` (throwaway accounts created via the admin API, deleted with their Storage photos after each test) and `openDevice(label)` (another phone: fresh context, no session).
- Login: the UI flow is real; only the `/auth/v1/otp` "send code" request is intercepted (no emails). The code comes from `auth.admin.generateLink` (`email_otp`). Non-auth specs sign in with the magic link (`/auth/confirm?token_hash=...`).
- `navigator.share`/`canShare`/clipboard are stubbed and logged (`support/device.ts`): assert what would be handed to Instagram/WhatsApp. `/api/metadata` is mocked with `page.route` in the browser; the real scraper is covered by Vitest fixtures.
- Story/OG images are checked for size and for the product photo (solid `PRODUCT_COLOR` PNG, pixel coverage). They are saved in `test-results/e2e/<test>/` so a human or the agent can look at them.
- Playwright's headless Chromium doesn't draw `backdrop-filter` like a phone (the bottom scroll edge renders only its tint), so e2e checks the scroll edges by how much they soften text (`sharpness`) and never by blur strength.
- Test accounts use the `wishly-e2e+` email prefix; cleanup only ever touches that prefix. Select by role/label (accessible names), never by CSS classes.
- CI (`.github/workflows/ci.yml`): E2E runs against a production build (`npm run build`, then Playwright starts `npm run start` when `CI` is set). For now it uses the app's only Supabase project (no real users yet, one set of migrations): repo secrets `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`. Plan once there are real users: a separate test project, by changing only those secret values (see e2e/README.md). The job names `Checks` and `E2E` are required checks in the GitHub ruleset and in Vercel Deployment Checks: renaming them silently drops the gate. Keep the `pull_request` trigger (never `pull_request_target`, the repo is public).

## Scraper
- Image = ranking, not a fallback chain. Every source adds candidates with a base score: JSON-LD Product 100 > store-specific (Amazon `#landingImage`) 95 > microdata 85 > og:image 80 > twitter:image 70 > image_src/meta 60 > loose `<img>` 30. Penalties for logo/icon/background/placeholder words and known-small sizes; SVGs, tracking pixels and `<100px` are dropped. A loose `<img>` only counts if its alt/filename names the product. Same URL from several declared sources gets a small bonus (`<img>` doesn't count as a declaration).
- Never skip JSON-LD because `JSON.parse` failed: many stores (Dyson) emit invalid JSON. `parseJsonLd` repairs it.
- Anti-bot pages are detected (`detectBlock`) and NOT parsed; the API returns `blocked: true` with the title from the URL slug and the original link. Signatures must be specific to the challenge page: Cloudflare/DataDome/PerimeterX scripts also appear on normal pages. Only pages <100KB are checked.
- We do not bypass bot protection (no stealth browsers, proxy rotation, CAPTCHA solving or crawler UA spoofing). Blocked stores need official APIs or a photo from the user.
- Real HTML fixtures live in `src/lib/scraper/__tests__/fixtures/`. When a store breaks, save a trimmed copy of its page there and add a case.

## Photos uploaded by the person
- When the store blocks or has no photo, the add/edit sheet asks for a photo (`lookupNotice`, derived on every render from the lookup outcome + current draft). The photo tile in the preview is always tappable: "Subir foto" / camera badge to change it (also fixes a wrong scraped photo).
- Client resizes to JPEG (max 1600px, white background) and uploads straight to Storage (`usePhotoUpload`), path `<uid>/<uuid>.jpg`. Bucket limits (5 MB, jpeg/png/webp) and RLS enforce it server-side.
- An uploaded photo always beats the store's (`applyMetadata(..., { keepImage })`). Submit is disabled while reading the link or uploading.
- `updateWish`/`deleteWish` remove the replaced/deleted photo if it's the user's own (`ownPhotoPath`). Photos uploaded and then abandoned (sheet closed without saving) stay orphaned: a cleanup job is pending.

## Single list (app-level, no DB change)
- The schema still allows many wishlists per owner. The app uses one "default" list: `features/wishes/data/default-wishlist.ts`.
- Created as `{ title: "Mis deseos", visibility: "public" }` at onboarding (`createProfile`) and lazily on the first `addWish`. Reads never create it.
- Default = oldest `public` list, else oldest list (`pickDefaultWishlist`, tested). Accounts from before the redesign had only `unlisted` lists, so `/u/username` showed them empty; 0005 makes their default list public.
- It must be `public` so `/u/username` can show it through RLS. `/l/[shareId]` still works and renders the same view.

## Sharing
- The shared link is always `/u/username`. Compartir uses the native share sheet and falls back to copying (with a `Toast`).
- Historia copies the link right on tap (clipboard needs the user gesture), then opens a sheet with the story image preview. On phones the button calls `navigator.share({ files })` and Instagram appears in the share sheet; on desktop it downloads the PNG. A web page can't open Instagram Stories directly (that needs a native app and a Facebook App ID).
- The story image (`renderStoryImage` in `src/lib/og.tsx`) leaves an 880x200 slot at the bottom for Instagram's link sticker, which is bigger than it looks.

## Next.js 16 gotchas (learned the hard way)
- Cache Components: any page reading cookies/params must render that part inside `<Suspense>`. Pattern used everywhere: sync page component → `<Suspense fallback={skeleton}>` → async inner component.
- `src/lib/supabase/server.ts` calls `await io()` (from `next/cache`) after `cookies()`, because supabase-js reads `Date.now()` and Next errors otherwise. Keep it.
- Components using `usePathname`/`useSearchParams` (TabBar, AddWishSheet) must also be inside Suspense.
- Mutations: Server Actions + `refresh()` from `next/cache`. "Close the sheet on success" is done inside the `useActionState` callback, not in a `useEffect` (lint rule `react-hooks/set-state-in-effect`).
- `notFound()` inside a streamed Suspense boundary returns HTTP 200 with the not-found UI (known PPR behavior).
- On Windows the dev server can miss file changes and keep serving an old compile, even after a restart (Turbopack's disk cache). Stop it, delete `.next` and start again.
- Bundled Next docs live in `node_modules/next/dist/docs/` — check them before assuming APIs from older versions.

## Design system: "Pearl glass" (iOS look, soft gradients, little pink)
Tokens live in `@theme` in `src/app/globals.css`. Reuse tokens and utilities; don't hardcode new colors.
- Colors: `pearl` (background, with lilac/blush/haze glows on `body`), `night` (dark surfaces: tab bar, primary pill, "+" island), `ink`/`ink-2`/`ink-3` (text), `fill`, `sep`, `tile` (image placeholders), `orb`/`orb-light`/`orb-deep` (the only pink: the orb gradient), `reserved`/`reserved-ink`, `danger`/`danger-soft`.
- Utilities: `large-title`, `serif-soft`, `glass` (light frosted card), `glass-night` (tab bar), `card`, `lift`, `bg-orb`, `bg-orb-decor`, `tone-{lilac,sky,peach,blush}` (pastel fills picked by `toneFor(seed)`), `pressable` (tap bounce), `pill-field`, `bare-input`, `skeleton`.
- Pink is an accent, never a surface: it shows up only as the orb (inside pills, active tab, avatar ring, decor).
- Building blocks: `PillButton`/`PillLink` (variants dark | light | outline | glass, optional orb at start or end), `PillField`, `TextAreaField`, `IconButton` (needs `label`), `ActionTile` (icon above label, used for Compartir / Historia), `Toast` (top notice above sheets, e.g. "Link copiado"), `Sheet` (floating inset panel, X button, swipe down, Escape, tap outside). Every add/edit/reserve flow is a `Sheet`.
- `ProductCard` is the wish card in "Mis deseos" and on the shared list (2-column grid): the photo fills a 4:5 card (`object-cover`) with a frosted glass panel at the bottom holding store (small caps) / title (2 lines) / price (`formatPrice`, built by hand instead of `Intl` so server and browsers render the same string). The price comes only from the store (not editable); the shared list's "Deseo" sheet shows it under the name. No photo → pastel tone + gift icon + "Sin foto". No buttons on the card: tapping opens the sheet, and guests reserve from there. On the shared list, reserved wishes are dimmed with a "Reservado" / "Lo regalás vos" chip.
- Glass is for navigation, summary cards (hero, profile link card) and the `ProductCard` info panel; no other list content.
- Scroll edge effect (iOS 26 "soft" style): `ScrollEdge` at the top and bottom of the dashboard and the shared list. Content blurs and fades into the screen edges (progressive blur = 5 masked `backdrop-filter` layers, 1px to 16px, + a light pearl tint, `scroll-edge` utility; a strong tint paints over the blur and the effect looks like a plain fade). The top edge fades in over the first 40px of scroll (scroll-driven animation; always on where unsupported). Never put opacity, filter or mask on the `.scroll-edge` container: it becomes a backdrop root and the blur stops seeing the page.
- No secondary/explanatory text in screens: titles and actions only.
- Inputs are 17px minimum (prevents iOS zoom on focus).
- Serif (`serif-soft`) only for brand moments: wordmark, empty states, the shared list title. Everything else is SF/Inter.
- Logo is a stroke bow (`BowMark`). No emojis in the UI.
- Light mode only for now.
- Tab bar: dark glass capsule sized to its two tabs (Mis deseos with the gift icon / Perfil) + a separate "+" island. The island opens the add sheet through `AddWishProvider`/`useAddWish()` (React context, no window events). Adding from another tab navigates back to /dashboard.

## Conventions
- UI copy in Argentine Spanish with voseo. Code (identifiers and comments) in English.
- **Do not add code comments** unless the logic is genuinely hard to understand without one (a non-obvious workaround, a browser quirk, a security reason). Never comment what the code already says: no restating class names, props or what a line does. When a comment is truly needed, keep it to one short line, in English. Keep the existing comments: when rewriting a file, carry them over and update them if the code they describe changes.
- Product images use plain `<img>` (any store domain), not `next/image`.
- Validate every Server Action input with Zod. Errors are returned as `{ error }`, success as `{ ok: true }`.
- Class names: `cn()` from `src/lib/cn.ts` (simple truthy join, no tailwind-merge). Variant styles keep explicit lookup tables so classes never conflict.

## Not exposed in the UI after the redesign (columns still exist)
Priority, quantity, occasion, event date, list visibility and bio. Deleted routes: `/dashboard/lists/[id]`, `/dashboard/gifts` (the "Regalos" tab and `features/gifts`; the `my_reservations()` RPC still exists).

## Setup status
- Supabase project `whisly` (ref `pwshqxoxywovjkrxzvso`, us-east-1) is connected in `.env.local`. 0001/0002 were run in the SQL Editor, so they don't appear in the migration history; 0003 (`wish_photos`) and 0004 (`restrict_my_reservations`) were applied through the Supabase MCP on 2026-12-17. 0005 (`default_list_public`) was applied the same way on 2026-12-18, and 0006 (`item_limits`) on 2026-12-26. Setup steps for a new project are in README.md (run the migrations in order, add `{{ .Token }}` to the Magic Link email template, set URL config, fill `.env.local`).
- Supabase grants EXECUTE on every new `public` function to `anon`/`authenticated`/`service_role` (default privileges), so `revoke ... from public` does NOT close a function to anon: revoke from `anon` explicitly. `test:db` mirrors these default privileges and has a guard: only `get_shared_wishlist`, `reserve_item` and `cancel_reservation` may be SECURITY DEFINER + executable by anon. A new anon RPC must be added to `ANON_RPCS` on purpose.
- Only tested against a mocked Supabase API plus PGlite for SQL.

## Known limitations / roadmap
- Owner could see reservations by opening her list in incognito (same as Elfster/Giftful). Possible option: hide reservations from everyone.
- No rate limiting on `reserve_item` → add Cloudflare Turnstile or per-IP limit before going public.
- Scraper runs in-app; `safeFetch` doesn't cover DNS rebinding. Move it to an isolated service for production.
- Amazon often blocks scraping (fallback: title from URL). Better coverage needs official APIs (Amazon PA-API, Mercado Libre API).
- Default Supabase SMTP has a very low hourly limit → configure custom SMTP.
- Next ideas: "Share to Wishly" from the phone (PWA Web Share Target), avatar upload (Supabase Storage), drag-and-drop reorder, "ya lo recibí", follow friends' lists, event reminders, price-drop alerts, affiliate links as business model, dark mode.
