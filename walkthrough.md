# BAA Final Production Audit & Student Admission Readiness — Walkthrough

Audit Timestamp: `2026-12-07T16:56:50Z`  
Scope: Read-only end-to-end inspection of Billionaires AI Academy & Africa Blockchain University (`server.ts`, `src/server/*`, `src/pages/*`, `src/components/*`, `src/context/*`, `src/lib/*`, `src/data/*`, `src/db/*`, runtime environment, and live HTTP endpoints on port `3000`).  
No legacy modules or the 100-course legacy catalogue (`course-1`–`course-100`) were modified during this audit; all sensitive security and payment changes are held pending explicit Platform Owner approval.

---

# Security Summary

## Reviewed Files
- Backend Entry & Auth Helpers: `server.ts`, `src/server/adminAuthHelper.ts`, `src/server/homepageSpotlightRoutes.ts`
- Payment & Enrolment Workflows: `src/lib/paystack.ts`, `src/components/PaystackButton.tsx`, `src/server/ceColonyRoutes.ts`, `src/pages/CourseDetailPage.tsx`, `src/pages/LearnPage.tsx`, `src/components/explainer/GlobalCheckoutModal.tsx`, `src/server/explainerVideoRoutes.ts`, `src/server/mediaRegistryRoutes.ts`
- Legacy & Flagship Academy State: `src/components/AdminLoginModal.tsx`, `src/context/EcosystemContext.tsx`, `src/context/HomepageSpotlightContext.tsx`, `src/server/futureTechAcademyRoutes.ts`, `src/server/nyaieRoutes.ts`
- Database Schemas & Config: `src/db/*.sql`, `.env.example`, `package.json`

## Verified Safeguards
- **Server-Side Token Signing & Validation (Newer Admin Modules)**: `src/server/adminAuthHelper.ts` uses HMAC-SHA256 signed Bearer tokens (`signAdminToken` / `verifyAdminToken`) with timing-safe comparison (`crypto.timingSafeEqual`) and `scryptSync` password verification (`verifySecretString`). Protected admin endpoints (`GET /api/homepage/admin/state`, `GET /api/explainer/admin/state`, `GET /api/media/admin/state`, `GET /api/future-academy/command/overview`, `GET /api/nyaie/admin/children`, `POST /api/deal-room/approvals/:id/decide`) consistently returned `HTTP 401` when probed without a Bearer token.
- **Asset URL Sanitization & Upload Validation**: `sanitizeAssetOrExternalUrl` rejects non-HTTP(S) schemes and `..` path traversal; `POST /api/homepage/admin/upload` checks image magic bytes (`PNG`, `JPEG`, `WebP`) and enforces a 6 MB size limit.
- **Server-Side AI Key Isolation**: `GEMINI_API_KEY` is read exclusively in server-side routes (`server.ts`, `futureTechAcademyRoutes.ts`, `explainerVideoRoutes.ts`, `nyaieRoutes.ts`) and never sent to the browser.
- **Children's Discovery Safeguards (`nyaieRoutes.ts`)**: Under-18 records are stored in a dedicated `nyaie_children_protected.json` file separate from adult records, require explicit guardian consent flags, enforce `publicProfileEnabled: false`, `messagingEnabled: false`, and `financialFeaturesDisabled: true`, and verify a guardian access code before updating child safety settings.

## Open Findings (Needs Owner Follow-Up)
1. **Unclaimed First-Run Admin Bootstrapping (`P0`)**: Because `ADMIN_ACCESS_KEY` is not set in the live runtime (`GET /api/homepage/admin/auth/status` returned `{"envConfigured":false,"hasClaimedCredential":false,"needsSetup":true}`), any unauthenticated visitor can call `POST /api/homepage/admin/auth/setup` to claim the global administrator passkey and mint valid Bearer tokens across protected admin routes.
2. **Ephemeral Signing Secret on Restart (`P1`)**: `SESSION_SECRET` is not set in the environment, so `src/server/adminAuthHelper.ts` falls back to random bytes at startup—signing out active admins on every container restart and breaking multi-instance session validation.
3. **Hardcoded Admin Email, Passkey & Client-Side Auth Bypass (`P0`)**: `src/components/AdminLoginModal.tsx` (lines 13–14, 38–39) and `src/context/EcosystemContext.tsx` (lines 487–494) embed plaintext admin credentials (`naijaukmusicalfusion@gmail.com` / `RichConnectVault2026!Secure`) and an `Auto-fill Preset` button directly in the client JavaScript bundle, storing a static `'token_vault_2026_super_admin'` token in `localStorage`.
4. **Simulated / Unverified Payments & Forged Webhook Acceptance (`P0`)**:
   - `src/lib/paystack.ts` and `src/components/PaystackButton.tsx` contain test-card presets, reference `PAYSTACK_SECRET_KEY` on the client side, and fall back to unconditionally marking simulated transactions `verified: true` in `localStorage`.
   - `POST /api/webhooks/paystack` in `src/server/ceColonyRoutes.ts` (line 386) does not verify Paystack's `x-paystack-signature` HMAC-SHA512 header and returned `HTTP 200` on an unsigned forged payload (`FORGED_TEST_REF`).
   - Paid unlocks and enrolments (`POST /api/future-academy/enrollments`, `POST /api/explainer/purchases`, `POST /api/media/unlock`, `LearnPage.tsx` auto-enrol, `CourseDetailPage.tsx` `Instant Demo Enroll`) grant access or record ledger amounts from unverified client requests without gateway confirmation.
5. **Unauthenticated Backend Mutation & Payout Routes (`P0`)**: Across `server.ts` and `src/server/*.ts`, only 39 guard checks exist across 228 mutation endpoints (`POST`/`PUT`/`PATCH`/`DELETE`). Unauthenticated live probes reached business logic (returning `400` or `200` instead of `401`) on `POST /api/nova/withdraw_royalties` (`HTTP 200`), `POST /api/deal-room/deals`, `POST /api/ce-colony/payout`, `POST /api/growth-os/revenue/verify-transaction`, `POST /api/media/unlock`, `POST /api/staking/lock`, `POST /api/aurum/payout`, `POST /api/code-vein/payout`, and `/api/udwn/jobs/execute` + `/api/udwn/payout/request`.
6. **No Real Student Accounts, Cross-Device Persistence, or Database Enforcement (`P0`)**: Legacy student accounts (`EcosystemContext.tsx`) live exclusively in browser `localStorage` with a single default demo user (`usr-student-001`) and zero login, sign-up, or password recovery. The 11 SQL schema files in `src/db/` have no runtime PostgreSQL/Supabase driver (`pg`, `drizzle-orm`, etc. are absent from `package.json`); runtime state relies on JSON files split across `/data/` and `data/`, plus in-memory-only arrays for `/api/udwn/*`, making data vulnerable to container restarts and multi-replica drift.
7. **Legacy Academy Missing Minor / Age Verification (`P1`)**: While `/nyaie` enforces strict minor safeguards, the main Academy checkout and `CourseDetailPage.tsx` enrol visitors without age gating or guardian verification.

---

## Verified Build & Runtime Checks (`2026-12-07T16:54–16:56Z`)
- `vite build` (`compile_applet`): **Passed**
- `tsc --noEmit` (`lint_applet`): **Passed**
- `npm audit --omit=dev`: **Could not run (`ENOLOCK`)** because workspace uses `bun.lock` (`84,299` bytes) rather than `package-lock.json`.
- **Media Streaming Check**: `GET /api/media/stream/vid-baa-intro` returned `HTTP 200 (video/mp4)`; however `GET /api/explainers/stream-demo` (referenced by all 30 Future Tech course video lessons) returned `HTTP 200 (text/html)` (SPA fallback HTML — broken video stream).
- **Live AI Tutor Check**: `POST /api/explainer/companion/ask` returned `HTTP 200` structured JSON; `POST /api/future-academy/ai/assist` returned `HTTP 502` wrapping an upstream Gemini API `503 UNAVAILABLE` high-demand error at test time.
