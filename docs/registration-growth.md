# Campaign and result access update

## Current campaign requirement

?Like dan repost campaign? replaces Instagram Story sharing and mention. Follow and the configured Like/tag task remain available. Participant `checklist.repost` attests to both liking and reposting the campaign. Administrators independently confirm Like and Repost; a Like check is required if either enabled task requires it, and is shown once. The mention control, requirement and rejection option are retired.

The shared config uses `items.repost`; disabled legacy `items.story` and `mentionRequired=false` are retained only for older clients. They never grant repost eligibility. Existing pending Story attestations/checks are not converted into evidence: the transition clears the changed action, increments revisions and archives the original state. Approved participants retain their access and original history. Existing per-tryout enabled/required choices carry over to the replacement action.

Apply Main DB `20261130000200_campaign_repost_config`, `20261130000300_campaign_repost_rules`, then `20261130000400_campaign_repost_transition` in **one PostgreSQL transaction**, before deploying the applications. These replace shared functions and normalize private configuration; use reviewed SQL on the current unbaselined database, not Prisma reset/deploy. `jitu-backend/test/campaign-repost.test.cjs` covers the old-to-new transition and independent verification; student and Team growth tests cover the visible controls and registration flow.


Registration now opens automatically at the public exam start only after the admin has supplied a valid Instagram campaign URL. No confirmation/Open click is needed. Without the URL or before the start, cards show **Lihat Tryout**, and detail shows **Periode Pendaftaran belum Dimulai**. The same rule applies to Free, Coin and Premium registration. Already registered participants retain exam access when registration closes.

Finished attempts always show Benar/Salah/Kosong and per-subtest counts. Before period end, no IRT/ranking/review is available. At period end, a positive solution price requires an unlock or active Premium Pass; zero-priced or fully-free tryouts include full features for every participant. Direct API requests, history/profile and dashboard score summaries enforce the same gates.

For a free participant, **Beli coin** opens `/shop?tryout=<id>`. After a confirmed top-up, Shop returns to that tryout with the coin confirmation modal. Spending remains explicit. Concurrent upgrade retries deduct once, keep the existing attempt and preserve the original registration method. A visible return link also supports completing payment separately.

Deploy Main DB `20261129000300_campaign_result_access` before both student applications. The migration is in `jitu-backend`; apply reviewed SQL to the existing unbaselined database. `npm run test:tryout-access` covers actual Next handlers with isolated localhost PostgreSQL and rendered card/detail/result gates. The backend lifecycle runbook documents the shared functions and prize publication behavior.

# Previous registration implementation notes

Dashboard, catalog and tryout detail share RegisterModal. New free registrations now open **Data Diri Peserta** first: WhatsApp number, contact email and school. Saved profile data prefills the form. A valid form enables **Lanjut ke Persyaratan**.

The next step always asks for Instagram username and says **Ceklis jika sudah.** Empty campaign URL means required follow @jituptn and join Komunitas JITU, with **Pastikan nomor HP sama seperti di bio.** A campaign URL means required follow plus the configured campaign checks. Username remains required when manual verification is disabled. Participants can return to their personal data before final submission.

Form state survives external tabs and reopening. External links open safe new tabs. Duplicate submission is blocked in UI and database. Contact details are normalized and saved atomically with registration; contact email does not change the login email. Pending users get no attempt until approval; scheduling remains enforced. Rejection displays reasons and allows corrected resubmission while open. Existing registered attempts, paid flow and sandbox preview are preserved.

Community/prize outcome sections remain configurable. The community destination is resolved from one mutable global Main DB setting; update it in Team ? Control Center ? Edit/Create Tryout ? Registration & Growth ? **Link Komunitas JITU (global)** ? **Simpan link global**. No frontend secret or deployment is needed to change the link. If it changes while a community form is open, the server requires reloading and the draft community checkbox is cleared for the new destination.

Authenticated Next `/api/proxy/tryout/[id]/register`, `/growth` and `/growth/events` use shared PostgreSQL functions. Own status/configuration is no-store. Instagram and personal data are not added to public catalog/dashboard listings. Visible pending UI polls every ten seconds and displays in-app status changes; no outbound notification integration was available.

Deploy all seven Main DB growth migrations from jitu-backend before using this revised flow. Existing tryouts are normalized to the new default rules by the last migration. PostgreSQL enforces personal fields, Instagram, follow, community/campaign requirements and revision checks independently of the browser.

`npm run test:growth` runs actual Next handlers against isolated localhost PostgreSQL plus render/normalization tests. The adjacent jitu-backend test fixture is required, or set GROWTH_FIXTURE_ROOT. Remote test databases are refused. Existing payment and Benar/Salah/Kosong regression tests remain available. An isolated Chromium harness also passed both modes, personal-data first step, global URL editing, rejection/resubmission/approval, external tabs, double-click dedupe, mobile/dark rendering and keyboard/Escape. Browser identity is substituted only inside that harness; Instagram/community checks remain manual.

See `registration-growth-files.md` for source inventory and backend documentation for schema/rollout/security.

The Dashboard also shows a yellow community invitation above the campus brand banner. Its `/komunitas` link resolves the current global community destination on each click and opens it in a new tab. The route returns a non-cached redirect, exposes no participant information, and gives a readable retry message if the destination is unavailable. `npm run test:community` checks global link changes, URL validation and failure handling.
