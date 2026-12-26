# NCNW Manhattan Section — Executive Operating Manual

**Document Purpose:** Institutional custody, disaster recovery, credential governance, and production domain cutover procedures for the **NCNW Manhattan Section Web Platform** (`manhattanncnw/ncnw-manhattan-web`).

**Custody Principle:** All organizational accounts, cloud infrastructure, domains, repositories, and production data belong permanently to the **National Council of Negro Women, Inc. — Manhattan Section** and are anchored to the official institutional account **`Techmanhattanncnw@gmail.com`**.

---

## 1. Account & Credential Custody Matrix

All primary infrastructure accounts should be registered under **`Techmanhattanncnw@gmail.com`** with **two-factor authentication (2FA)** enabled and recovery codes stored in the Section's executive custody record.

| Service | Primary Role | Institutional Account / Owner | Recommended Secondary Access |
| --- | --- | --- | --- |
| **GitHub** (`manhattanncnw/ncnw-manhattan-web`) | Source code, PR reviews, milestones, docs | `manhattanncnw` (`Techmanhattanncnw@gmail.com`) | Section President / designated Chair |
| **Vercel** | Next.js 16 hosting, staging & production deploys, env vars | `Techmanhattanncnw@gmail.com` | Technical Chair / Co-Admin |
| **Supabase** | PostgreSQL database, Auth, RLS, Storage (`media`, `confidential-vault`) | `Techmanhattanncnw@gmail.com` | Technical Chair / Co-Admin |
| **Resend** | Transactional SMTP for passwordless magic-link login emails | `Techmanhattanncnw@gmail.com` | Technical Chair / Co-Admin |
| **Domain Registrar** (e.g., Cloudflare Registrar / Porkbun) | Official `.org` domain registration & DNS records | `Techmanhattanncnw@gmail.com` | Section President |

### Key Custody Rules
- **No personal-only lock-ins:** Engineering contributors (`tef3573` or future volunteers) should work via collaborator access and Pull Requests—never as the sole billing or owner account.
- **Annual Leadership Transition:** Whenever the Section President or Website & Social Media Chair transitions, rotate 2FA recovery codes, review GitHub collaborators, and update `approved_financial_members` / `profiles` roles.
- **Annual Infrastructure Budget Cap:** **$300.00 / year** (primarily covering `.org` domain registration and contingency storage/scaling reserves; cloud free tiers currently cover standard Section traffic).

---

## 2. Environment Variables & Secrets Recovery

The production and staging builds in **Vercel** require the following environment variables (and local development uses `.env.local`, which is ignored by Git and must never be committed):

| Variable | Where to Find / Regenerate | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Project Settings → API | Project API endpoint |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API | Browser & SSR public anon key (protected by RLS) |
| `RESEND_API_KEY` | Resend Dashboard → API Keys | Sending passwordless magic-link login emails |
| `NEXT_PUBLIC_SITE_URL` | Your live production URL (e.g., `https://ncnwmanhattan.org`) | Canonical URL for magic-link auth callbacks |

### Recovery Procedure if Keys Are Exposed or Lost
1. **Supabase:** Rotate the affected API key in Supabase Dashboard → Project Settings → API, update the value in Vercel → Project Settings → Environment Variables, and trigger a redeploy.
2. **Resend:** Revoke the compromised key in Resend Dashboard → API Keys, generate a new key, update `RESEND_API_KEY` in Vercel, and redeploy.
3. **Auth Callbacks:** If magic links fail after rotating URLs or domains, verify Supabase → Authentication → URL Configuration includes `https://<your-domain>/auth/callback`.

---

## 3. Supabase Database, Storage & RLS Verification

### Core Tables & Storage Buckets
- **Database Tables:** `profiles`, `approved_financial_members`, `committees`, `committee_memberships`, `events`, `form_links`, `audit_logs`, `governance_documents`.
- **Storage Buckets:**
  - **`public-media` / `media`:** **Public** bucket (flyers, gallery photos, social assets).
  - **`confidential-vault`:** **Private** bucket (**Public bucket toggled OFF**). Strictly accessible via short-lived signed URLs (5-minute expiration) by `super_admin`, `admin`, `section_admin`, and assigned **Bylaws** / **Audit** committee members.

### Disaster Recovery & Backup Checklist
- **Database Backups:** Periodically export schema + data backups from Supabase (Dashboard → Database → Backups or via `pg_dump`) before major schema changes.
- **Immutable Audit Logs:** `public.audit_logs` is append-only (no `UPDATE` or `DELETE` RLS policies for standard executive operations) so every approval, revision request, and unpublish event in `/dashboard/approvals` stays permanently auditable.
- **Member Access Revocation:** To remove a departed member's access immediately:
  1. Remove or update their record in `approved_financial_members` and set `is_financial = false` / downgrade `role` in `profiles`.
  2. Remove any `committee_memberships` rows (especially for **Bylaws** or **Audit**).
  3. If urgent, disable or delete their session in Supabase → Authentication → Users.

---

## 4. Vercel Deployment & Rollback Recovery

1. **Routine Deployments:** Merging or pushing to `main` automatically triggers a production build on Vercel.
2. **Emergency Rollback (if a deploy breaks production):**
   - Open Vercel Dashboard → `ncnw-manhattan-web` → **Deployments**.
   - Locate the last known green production deployment.
   - Click the `...` menu → **Promote to Production** (or **Instant Rollback**).
   - No Git force-push is required to restore the live site immediately.

---

## 5. Custom `.org` Domain Cutover Checklist

When transitioning from the temporary `.vercel.app` preview/staging URL to the official custom `.org` domain (e.g., `ncnwmanhattan.org`):

1. **Register Domain:** Purchase the official `.org` domain under `Techmanhattanncnw@gmail.com` with auto-renewal enabled and WHOIS privacy turned on.
2. **Connect in Vercel:**
   - Vercel Dashboard → Project Settings → **Domains** → Add `ncnwmanhattan.org` and `www.ncnwmanhattan.org`.
   - Copy the DNS records provided by Vercel (`A` record for apex `@` and `CNAME` for `www`) into your registrar's DNS panel.
   - Wait for SSL certificate provisioning to show **Valid / Active**.
3. **Update Environment Variable:**
   - In Vercel → Environment Variables, update `NEXT_PUBLIC_SITE_URL` to `https://ncnwmanhattan.org`.
   - Trigger a **Redeploy** so server-rendered links and redirects pick up the new URL.
4. **Update Supabase Auth Redirects:**
   - Supabase Dashboard → Authentication → **URL Configuration**.
   - Set **Site URL** to `https://ncnwmanhattan.org`.
   - Add `https://ncnwmanhattan.org/auth/callback` (and `https://www.ncnwmanhattan.org/auth/callback`) to **Redirect URLs**.
5. **Verify Resend Sender Domain:**
   - In Resend Dashboard → **Domains**, add your custom domain and paste the required DNS verification records (`DKIM`, `SPF`, `DMARC`) into your registrar.
   - Confirm magic-link emails arrive cleanly from your official domain (e.g., `login@ncnwmanhattan.org`) without landing in Spam.
6. **Final Live Smoke Test:**
   - Open an incognito window and verify `/`, `/about`, `/programs`, `/events`, `/membership`, and `/login`.
   - Send a live magic link, sign in to `/dashboard`, verify `/dashboard/approvals` and `/dashboard/vault`, and confirm non-public event addresses remain masked when logged out.

---

## 6. Emergency Contacts & Escalation

- **Official Section Tech Custody Email:** `Techmanhattanncnw@gmail.com`
- **Repository:** `https://github.com/manhattanncnw/ncnw-manhattan-web`
- **Related Docs:**
  - `GOVERNANCE.md` — Institutional ownership vs. pro bono engineering workflow
  - `docs/user-guide.md` — Role-by-role Member Portal User Guide
  - `docs/milestone-1-report.md`, `docs/milestone-2-report.md`, `docs/milestone-3-report.md` — Phase completion records
