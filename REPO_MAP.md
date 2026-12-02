# JITU FRONTEND REPOSITORY MAP

> Quick reference for LLM agents. Consult before reading component files. This file is mutable — update it when adding routes, modules, or shared UI systems.

---

## 1. Directory Structure

```
jitu-frontend/
├── app/                         # Next.js 16 App Router (port 5173)
│   ├── (auth)/                  # Auth flows (/forgot-password, /reset-password; /login, /register at root)
│   ├── (main)/                  # Student-facing pages (/dashboard, /tryout, /latihan, /daily-streak, /arsip-soal, /soal-asli, /shop, /profile, /referral, /sandbox)
│   ├── (admin)/admin/           # Admin views (/admin/tryout, /admin/create-to, /admin/daily, /admin/packages, /admin/payments, /admin/user, /admin/hiring)
│   ├── blog/, careers/, hiring/, open-hiring/ # Public editorial & hiring routes
│   ├── api/                     # Route handlers & proxies (/api/proxy/*, /api/analytics/*, /api/catalog/*, /api/practice/*, /api/soal-asli/*, /api/hiring/*)
│   ├── layout.tsx               # Root layout (fonts, providers, Sonner toaster)
│   └── globals.css              # Tailwind v4 @theme inline tokens, semantic variables, KaTeX styles
├── modules/                     # Feature-sliced page modules (see modules/AGENTS.md)
│   ├── LandingPageModule/       # Public landing & marketing sections
│   ├── LoginModule/, RegisterModule/ # Auth screens
│   ├── DashboardModule/         # Student dashboard, tryout cards, stats, milestone
│   ├── TryoutModule/, TryoutDetailModule/, TryoutLeaderboardModule/ # Catalog, registration, ranking
│   ├── TryoutExamModule/, SubtestQuestionsModule/ # Active exam runner, timer, question viewer
│   ├── HistoryModule/           # Past tryout attempts & IRT score review
│   ├── LatihanModule/, DailyStreakModule/ # Daily practice & streak drills
│   ├── ShopModule/, PendingTransactionsModule/, PastTransactionsModule/ # Coin packages & Midtrans checkout
│   ├── ProfileModule/, ReferralModule/, HiringModule/ # Settings, PTN targets, referrals, careers
│   └── Admin*Module/, CreateTryoutModule/, EditTryoutModule/ # Admin tryout, daily, packages, payments, users, hiring
├── components/                  # Reusable UI components
│   ├── ui/                      # Core primitives (Button, Card, Dialog, Table, Tabs, Sheet, RichTextEditor, pixel icons, etc.)
│   ├── elements/                # Domain components (Navbar, BottomNav, AdminNavbar, StatCard, Leaderboard)
│   ├── ptn/                     # PTN/Prodi/School pickers
│   └── payment/                 # SnapQRIS & payment dialogs
├── lib/                         # Utilities, auth client, API helpers (`auth-client.ts`, `utils.ts`, etc.)
├── design.md                    # Visual language, tokens & per-element guardrails
├── writing.md                   # Student-facing voice, copy deck & microcopy rules
├── PERFORMANCE.md               # Local production benchmark for `/`
└── docs/                        # Auth & deployment guides (`firebase-auth.md`, `production-vercel.md`)
```

---

## 2. Key Routing & Architecture Patterns

* **Affiliate checkout**: `lib/shop-pricing.ts` shares active package/campaign/voucher validation between server routes and reserves Main DB `AffiliateCheckout` snapshots. Payment is persisted before gateway creation. `lib/affiliate-midtrans-expiry.ts` aligns gateway expiry with the snapshot; `lib/affiliate-refund.ts` reconciles verified cumulative refunds.
* **Affiliate lifecycle**: Main DB payment triggers journal commission once, for both Nest and Next confirmations. Verified terminal gateway states release uncertain transaction-cap reservations. Unassigned promotions retain their previous rates and limits.
* **Affiliate verification**: `tests/affiliate-checkout.test.cjs` uses temporary localhost PostgreSQL records and a test gateway adapter. `docs/affiliate-program.md` links the migration/deployment requirements and records the worktree Webpack build limitation.

* **Proxied Backend Requests**: Requests to `/api/proxy/*` are handled first by local Next.js route handlers (such as `/api/proxy/tryout`, `/api/proxy/tryout/[id]`, `/api/proxy/tryout/[id]/leaderboard`, `/api/proxy/tryout/[id]/register`, `/api/proxy/tryout/[id]/unlock`, `/api/proxy/dashboard/*`, `/api/proxy/profile/*`, `/api/proxy/shop/*`, `/api/proxy/auth/*`) and fall back to `http://localhost:3000` via `next.config.ts` rewrites.
* **Styling & Design**: Tailwind CSS v4 (`@theme inline` in `app/globals.css`) wired to semantic variables defined in [design.md](file:///C:/JITU-ECOSYSTEM/jitu-frontend/design.md). Copy follows [writing.md](file:///C:/JITU-ECOSYSTEM/jitu-frontend/writing.md).
* **State & Data Fetching**: React Server Components where possible; client components use `fetch` or hooks for dynamic polling.
* **Landing tryout schedule**: `LandingPageModule/components/TryoutScheduleSection.tsx` uses `useLandingTryouts` and `lib/api/landing-tryouts.ts` to read the anonymous published catalog every minute/on focus. Cards show actual titles, WIB schedules, registration availability, solution prices and participant counts; six slots prioritize ongoing, upcoming, then recent ended tryouts. Empty/error states never use placeholder schedules.
* Finished tryout summaries display Benar, Salah and Kosong totals and per-subtest counts before review release. IRT and review actions retain their release/access gates. `npm run test:tryout-counts` verifies these rendered states.

* Sandbox revision feedback uses POST /api/practice/revision, lib/sandbox-revision.ts, and SandboxRevisionButton to move QC questions to NEEDS_REVISION with reviewer notes.
* `/sandbox` lists two private test tryouts for sandbox users; `/api/sandbox/test-tryouts` resets only their own attempts and solution unlocks for those packages.
* The sandbox action on tryout detail uses `POST /api/proxy/tryout/[id]/restart` to replace the caller's progress with a fresh registration and preserve solution access.
* Practice questions use `PracticeQuestionText` for passages, stanzas and stems. Shared list rendering and short-answer guidance live in `lib/content-lists.ts` and `lib/question-guidance.ts`.
* **Practice access**: All signed-in students have unlimited practice, every subtest, and their own answer history. `lib/practice/` separates feed, evaluation, history, context and Sandbox permissions behind `lib/practice-store.ts`. `LatihanModule/hooks/` owns state, question loading, answers and Sandbox actions; its components render the arena and filters. Account subscription flags do not limit practice. `npm run test:practice` covers access and UI behavior.
* **Retired Premium Pass**: Landing and Shop show coin packages only; Next catalog and checkout reject Pass packages. Existing payment history and previously purchased tryout entitlements remain supported. Landing sections and Shop payment hooks/dialogs are split into scoped files.
* Dashboard stats are aggregated in `lib/dashboard-stats.ts` from submitted practice, daily and tryout answers. Streak days follow Asia/Jakarta and IRT scores come from finished tryouts.
* Shop payment reconciliation uses `lib/midtrans-server.ts`; `lib/free-voucher-payment.ts` handles atomic free-voucher redemption.

* **Registration growth**: `components/registration-growth/` owns shared social/outcome modals, state polling and form hook. `lib/growth/` owns contracts/client events/labels; `lib/server/growth-*` owns private PostgreSQL access/status. Next `tryout/[id]/growth` and `/events` routes integrate with existing registration and Dashboard/catalog/detail. See `docs/registration-growth.md` and `npm run test:growth`.
* **Community invitation**: `DashboardModule/components/CommunityBanner.tsx` places a yellow community CTA above the campus brand banner. `/komunitas` resolves the latest global destination through `lib/server/community.ts` on every click and redirects without caching; it exposes no participant data. `npm run test:community` verifies mutable destinations and failure handling.

* Free registration now collects WhatsApp/contact email/school first; blank campaign requires follow + community, campaign mode retains follow + campaign tasks. One mutable Main DB `TryoutGrowthSettings` destination is edited through Team `tryout-growth/settings`; contact snapshots and independent community review preserve privacy/audit. See `docs/registration-growth.md`.

* **Tryout lifecycle & prizes**: `components/prize/` (prize status card, claim modal, e-wallet logos; drop official SVGs into `public/logos/ewallet/{gopay,ovo,dana}.svg`), `components/notifications/notification-bell.tsx`, `components/registration-growth/registration-success-host.tsx` (Coin/Premium success modal), `lib/api/prize.ts`, `lib/server/results-release.ts`, and `/api/proxy/tryout/[id]/{results-state,prize/claim,lifecycle/events}` + `/api/proxy/notifications`. Free Registration is a single compact modal (no profile step).

* **Campaign/result access**: `lib/server/tryout-access.ts` and `lib/tryout-registration.ts` share registration state across dashboard, catalog and detail. Closed cards show Lihat Tryout; result counts remain visible after completion. Results release at period end with coin/free/premium entitlement gates on every score surface. `useTryoutUnlock.ts` and Shop `TryoutCoinReturn.tsx` support free-to-coin upgrades. Requires Main DB migration `20261129000300_campaign_result_access`; `npm run test:tryout-access` verifies real Next handlers, concurrent coin upgrades and rendered states.

* **Leaderboard highlights**: Leaderboard `highlightCount` comes from the per-tryout lifecycle setting independently of prizes. `LeaderboardTable` highlights national Top N rows and `LeaderboardRankBadge` renders rank medals. Searching preserves the original national rank. `npm run test:leaderboard` verifies rendering boundaries, search/filter behavior and actual Next metadata.

* **Campaign repost requirement**: Free registration uses canonical `repost` checks for ?Like dan repost Feeds?. Student forms, saved drafts and pending notices no longer require Story/mention. The retired Story draft key is never reused as a repost claim. Requires Main DB campaign-repost migrations before deployment.

* **Registration presentation**: Social requirements show a "Ceklis jika sudah" legend and spaced touch targets. `registration-confetti.tsx` plays a full-screen, non-interactive three-second burst only after a successful Free submission; revisiting/polling status does not replay it, and reduced motion disables the effect.
