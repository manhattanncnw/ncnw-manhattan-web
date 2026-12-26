# Milestone 3 — Financial Member Sanctuary & Committee CMS

**Status:** Code Complete — Pending Production SQL & Smoke Testing
**Target Due Date:** January 18, 2027
**Branch:** Merged to `main` (from `cms_wrk`)
**Stack:** Next.js 16.5.1 (Turbopack, Cache Components), Supabase (Auth, Postgres, RLS, Storage)

---

## Completed & Merged to `main`

### 1. Authenticated Member Sanctuary & Role-Based Dashboard (`/dashboard`)
- **Portal Hub (`/dashboard`):** Five active, role-gated command cards linking directly to dedicated sub-routes:
  1. **Member Calendar & RSVPs** (`/dashboard/calendar`)
  2. **Committee Workspace** (`/dashboard/committee`)
  3. **Event & Workshop Builder / Events & Proposals Hub** (`/dashboard/events`)
  4. **Photo & Flyer Uploader** (`/dashboard/media`)
  5. **Survey & Form Links** (`/dashboard/forms`)
- **Auth-Aware Navigation (`src/components/Navbar.tsx`):** Dynamically listens to Supabase auth state (`getSession` + `onAuthStateChange`) to swap **Member Login** (`/login`) to **Dashboard** (`/dashboard`) on both desktop and mobile when signed in.
- **Loading Skeleton (`src/app/dashboard/loading.tsx`):** Prevents white-screen flashes during Next.js 16 `<Suspense>` streaming transitions across `/dashboard` and all sub-routes.

### 2. Member Calendar & RSVPs (`/dashboard/calendar`)
- Interactive calendar displaying published events with unlocked physical venue addresses / Zoom links for signed-in members.
- Working **RSVP toggling** (`Going (Cancel RSVP)` / `RSVP — Going`), inline **Edit**, and **Delete** controls.
- Plain-text location / Zoom link input (refactored to remove `NycVenueAutocomplete`).

### 3. Role-Scoped Committee Workspaces (`/dashboard/committee`, `/dashboard/committee/[slug]`)
- Dynamic workspace views scoped by role (`super_admin`, `admin`, `chair`, `member`) with clear access badges (`ADMIN`, `RESTRICTED`, `CONFIDENTIAL`).
- Status counters (**Drafts**, **Pending Approval**, **Published**) and inline **New Event / Workshop** creation form.
- Submit-for-approval workflow allowing chairs to stage drafts before public visibility.

### 4. Events & Proposals Hub (`/dashboard/events`)
- Centralized command center (`src/components/EventsCommandCenterClient.tsx`) wrapped in `<Suspense>` for Next.js 16 Cache Components, featuring three tabs:
  - **All Events:** Searchable and filterable by committee, status, and visibility (`Public` vs. `Members Only`), with one-click **Duplicate**, **Publish / Unpublish**, and **Delete**.
  - **Pending Approvals:** Single review inbox for `draft` and `pending_approval` events across all committees for leadership approval or return to draft.
  - **Propose / Create Event:** Full builder with Section-Wide or Committee hosting, recurrence generator (weekly, biweekly, monthly), plain location / Zoom link input, registration link, and optional proposal notes for the President / Executive Board.

### 5. Photo & Flyer Media Uploader (`/dashboard/media`)
- Built `src/components/MediaUploaderClient.tsx` wired to the public Supabase Storage **`media`** bucket.
- Supports drag-and-drop or file picker uploads for **JPG, PNG, WebP, GIF, and PDF** (up to 10 MB per file).
- Organized into folders: `flyers`, `gallery`, `social`, and `documents`.
- Live image/PDF previews, one-click **Copy URL**, and **Delete** controls for admins and chairs.

### 6. Survey & Form Links Directory (`/dashboard/forms`)
- Built `src/components/FormLinksManagerClient.tsx` backed by the **`form_links`** table in Supabase.
- Central directory for external RSVP, volunteer sign-up, feedback, and member survey links (Google Forms, Jotform, Eventbrite, etc.).
- Category badges, committee tagging, audience toggle (`Public` / `Members Only`), active/archived filtering, one-click **Copy URL**, **Archive / Restore**, and **Delete**.

---

## Remaining Verification & Follow-Ups

- [ ] **Supabase SQL Execution (Production):** Confirm the SQL scripts have been run in the Supabase Dashboard → SQL Editor for:
  - `media` storage bucket + RLS policies (for `/dashboard/media`)
  - `form_links` table + RLS policies (for `/dashboard/forms`)
- [ ] **End-to-End Smoke Tests on Production (`main`):**
  - Verify top-right navbar swaps **Member Login** ↔ **Dashboard** on sign-in / sign-out.
  - Upload and delete one test flyer in `/dashboard/media` and verify its copied public URL loads.
  - Create, archive, and delete one test link in `/dashboard/forms`.
  - Submit a test event proposal as a chair and approve/publish it as an admin in `/dashboard/events`.

---

## Parked for Future Milestones (Back Burner)
- **Google Drive Photos Archive** integration / quick-link banner inside `/dashboard/media`.
- **Phase 2 Events Hub:** Attach flyer URLs from `/dashboard/media` directly inside `/dashboard/events` and committee workspaces.
- **Phase 3 Email Alerts:** Resend notifications to leadership when event proposals are submitted and to members when events are published.
