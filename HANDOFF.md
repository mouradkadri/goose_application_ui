# GooseJobs — Session Handoff

_Last updated: 2026-12-12._

> **Current status, known breakage and next steps are in `../HANDOFF.md` ("Status audit 2026-12-12").**
> The frontend build currently fails. The TODO list below dates from early November and is partly stale.

## How to run

Backend (from `Goose_Job_AI/`, venv at `myenv/`):
```
myenv/Scripts/python.exe -m uvicorn api:app --reload --port 8000
```
Frontend (from `Goose_Job_UI/`):
```
npx next dev --webpack --port 3005
```

## Route map

| URL | What it is |
|-----|-----------|
| `/` | Landing page (public) |
| `/workspace` | Main workspace — requires auth (`gj_token` JWT or `gj_access` code cookie) |
| `/demo` | Request demo access form — sends email to owner, no instant access |
| `/enter` | Access-code gate → `/workspace`. Add `?mode=demo` to seed demo data on success |
| `/enter?mode=demo` | Same gate but seeds 15 pre-loaded demo jobs into localStorage on success |
| `/login` | JWT sign-in page |
| `/register` | JWT register page → `/onboarding` |
| `/onboarding` | Setup flow → `/workspace` |
| `/job-tracker/[id]` | Individual job detail |

## Auth model (current)

Two auth paths coexist:
- **Legacy** — `ACCESS_CODE` env var + `gj_access` cookie. Set in `.env.local`, currently `goose2026`.
- **JWT (Phase 3)** — register/login via `/auth/*` backend endpoints, `gj_token` + `gj_refresh` httpOnly cookies.

`proxy.ts` accepts either. If `ACCESS_CODE` is unset, everything is open (local dev).

## Demo flow

1. Visitor clicks "Request demo access" on landing → fills form at `/demo`
2. Server emails **kadriemna97@gmail.com** with their name + email (via `mourad46327@gmail.com` SMTP)
3. Owner replies manually with the access code (`goose2026`)
4. Visitor enters code at `/enter?mode=demo` → demo data seeded → workspace opens

**SMTP setup required** — open `.env.local`, replace `<paste-app-password-here>` with a Gmail App Password for `mourad46327@gmail.com` (generate at myaccount.google.com/apppasswords). Until then, requests log to server stdout only.

## What was done (this session, 2026-09-24 → 2026-09-27)

### Demo gate
- `/demo` replaced with a "Request demo access" form (name + email + optional message)
- `app/api/request-demo/route.ts` — sends notification email via nodemailer, falls back to console log
- `proxy.ts` updated — JWT + legacy access code both accepted; `middleware.ts` deleted (deprecated in Next.js 16.3, replaced by `proxy.ts`)
- `/enter?mode=demo` seeds demo localStorage on successful code entry

### Phase 0 — Cleanup ✅
- Deleted dead `job_finder/main_flow.py`
- Deleted `emoji_hits.txt`
- Confirmed no stray `node_modules` in Python repo

### Phase 3 — JWT Auth ✅ (core done)
**Backend:**
- `User` model added to `job_finder/db/models.py` (id, email, hashed_password, email_verified, plan, stripe_customer_id)
- Alembic migration `b4c5d6e7f8a9_phase3_users_table.py` — ran, `users` table is live
- `job_finder/services/auth_service.py` — bcrypt hashing, JWT creation/verification, `get_current_user` dependency
- New endpoints in `api.py`: `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`
- `JWT_SECRET` added to `Goose_Job_AI/.env`
- Packages installed: `python-jose[cryptography]`, `passlib[bcrypt]`, `slowapi`

**Frontend:**
- `app/login/page.tsx` — sign-in form
- `app/register/page.tsx` — register + confirm password form
- `app/api/auth-backend/[...path]/route.ts` — proxies `/api/auth-backend/*` → FastAPI `/auth/*`, relays Set-Cookie
- Landing page nav: Sign in → `/login`, Register → `/register`

---

## TODO — remaining phases

### 🔴 Theme switch (new — 2026-10-31)
User wants to move away from vibe-coded/AI-slop visual defaults. Research done; pick one and apply.

**Recommended picks (warm, professional, SaaS-appropriate):**
- **Claude theme** — closest to current Field Guide palette; amber/taupe, literary headers. Start here.
  → `ui.shadcn.com/themes` → search "Claude" → copy CSS variable block
- **TweakCN** — visual real-time editor; best for fine-tuning to exact `#e8933a` amber.
  → `tweakcn.com` → pick Solar Dusk or Claude as base → export → paste into `globals.css`
- **Identity Forge** — full design kit with semantic tokens + DESIGN.md + font pairing (69 free kits).
  → `identityforge.io/kits`

**Other sources explored (all free, Tailwind v4):**
- 21st.dev community: 623+ themes at `21st.dev/community/themes`
- Shadcnblocks: 11 free brand-inspired themes at `shadcnblocks.com/themes`
- Shadcndesign: 12 hand-crafted at `shadcndesign.com/themes`
- Nodlume generator: 40 palettes + 67 font pairings at `nodlume.dev/theme-generator`

**How to apply:** replace the `:root` CSS variable block in `app/globals.css`. Keep existing font imports (IBM Plex Sans + Bricolage Grotesque) — better than most theme defaults. Keep all anti-slop rules from the design system memory.

**Scope:** `globals.css` only (30 min task). No component changes needed — all components already use CSS vars.

- [ ] Pick a theme from sources above
- [ ] Paste CSS variables into `app/globals.css` (replace `:root` block)
- [ ] Verify dark mode (`[data-theme="dark"]` or `.dark` selector still works)
- [ ] Spot-check: landing page, workspace, onboarding, job cards

---

### ✅ Pricing page (done — 2026-11-04)
`app/pricing/page.tsx` live. Free vs Pro tier cards, FAQ strip, "Join Pro waitlist" mailto CTA.
"Pricing" link added to landing page nav.

- [ ] Add upgrade CTA in workspace settings panel (links to `/pricing`)

---

### 🔴 SMTP setup (immediate, manual)
Replace `<paste-app-password-here>` in `.env.local` with the Gmail App Password for `mourad46327@gmail.com`.

### ✅ Phase 3 — JWT auth (done — 2026-11-04)
- ✅ All 6 `/generate/*` frontend proxy routes + `/find-jobs-stream/` + `/resume/` now forward the browser's `gj_token` cookie to the backend via `proxyHeaders()` in `lib/backend-auth.ts`
- ✅ Resume IDOR fix: `/resume/upload/`, `/resume/active/`, `/resume/history/` now use `get_optional_user`; authenticated uploads set `user_id` on the row; reads filter by `user_id` when JWT present
- ✅ Rate limiter already keyed by user_id when JWT present (was already implemented)
- ✅ Forgot-password frontend: `app/forgot-password/page.tsx` + `app/reset-password/page.tsx` + login page "Forgot password?" link
- ✅ proxy.ts: `/pricing`, `/forgot-password`, `/reset-password` added to PUBLIC_PREFIXES

Remaining (lower priority):
- [ ] `SavedJob.user_id` repoint — SavedJob endpoints still use session_id (OK for now; frontend uses localStorage, not server-side job storage)
- [ ] CORS: set `ALLOWED_ORIGINS` env var in Modal secrets to your frontend domain (currently `*`)
- [ ] Rate limiting on more endpoints if needed

### ✅ Phase 4 — Stripe billing (done — 2026-11-04)
- ✅ `job_finder/services/billing.py` — quota check, usage fetch, generation/search logging, Stripe helpers (all gracefully skip if `STRIPE_SECRET_KEY` unset)
- ✅ `stripe>=6.0` added to `requirements.txt`
- ✅ `/billing/usage` (GET), `/billing/checkout-session` (POST), `/billing/portal-session` (POST), `/billing/webhook` (POST) endpoints in `api.py`
- ✅ Quota enforced on all 6 `/generate/*` endpoints (10 AI generations/month free) and both `/find-jobs/*` endpoints (5 searches/month free)
- ✅ Fixed broken `get_optional_user` import — moved all auth_service imports to top-level in `api.py`
- ✅ `app/api/billing/[...path]/route.ts` — Next.js proxy for billing endpoints
- ✅ `app/billing/success/page.tsx` + `app/billing/cancel/page.tsx` — Stripe redirect pages
- ✅ `/billing` added to `proxy.ts` PUBLIC_PREFIXES
- ✅ "Plan & Billing" SettingsCard added to `components/settings-panel.tsx` — shows usage meters + Upgrade/Manage CTA

**To activate Stripe:** set `STRIPE_SECRET_KEY`, `STRIPE_PRO_PRICE_ID`, `STRIPE_WEBHOOK_SECRET` env vars. Until then, clicking "Upgrade to Pro" redirects to `/pricing` (graceful fallback).

### 🟡 Phase 5 — Feature build-out
Existing generation endpoints (5A–5D) work but need Workstream L polish:
- [ ] Wrap all 5 Gemini endpoints in structured-output + retry layer (`job_finder/services/llm/`)
- [ ] "Don't invent skills" faithfulness guardrail
- [ ] Per-call token/cost logging to `generations` table
- New features (paywalled, after Phase 4):
- [ ] 5E Career Path Explorer (needs web grounding + citations)
- [ ] 5F Application Tracker + Success Predictor (needs Workstream D outcomes)
- [ ] 5G Salary & Negotiation Coach (needs salary data + citations)
- [ ] 5H Skill-Building Recommender
- **⚠️ Interview prep UI is marked "coming soon" — ship it or remove the placeholder** (makes product feel unfinished)
- [ ] Per-job notes field (text area for recruiter calls, feedback, next steps)

### 🟡 Phase 6 — Data flywheel & performance
- [ ] Background job queue (Celery/RQ + Redis) for long searches
- [ ] Result caching for repeated queries
- [ ] Per-provider circuit breakers
- [ ] Retrain bi/cross-encoders on real user outcome data

### 🟡 Phase 7 — Compliance & legal
- [ ] Account deletion cascade (all user data)
- [ ] Data export endpoint
- [ ] ToS + Privacy Policy pages
- [ ] Training data opt-in consent flow

### 🟡 Phase 8 — SaaS polish
- [ ] Transactional email (Resend/Postmark) for verify-email + password reset
- [ ] Onboarding email sequence — day 1 "get started" nudge, day 3 "upload your resume" reminder (no tool yet; Resend or similar needed)
- [ ] `package.json` name → "goosejobs" (currently "my-v0-project")
- [ ] OG image for social sharing
- [ ] Privacy-friendly analytics (PostHog)
- [ ] Digest failure alert — email user when their nightly digest errors (currently silent)
- [ ] CSV export for all tracked jobs + application history

---

## Key gotchas

- **Turbopack disabled** — always use `--webpack` flag.
- **Gemini quota exhausted (429)** — generation falls back gracefully (no error shown to user).
- **CORS is still `*`** — lock in Phase 3 remaining work (`ALLOWED_ORIGINS` env var).
- **JWT endpoints exist but data endpoints still use session_id** — demo + existing users unaffected; new JWT-registered users won't see their server-side data yet until Phase 3 repoint is done.
- Nothing pushed to any remote yet — all commits are local on `main`.
