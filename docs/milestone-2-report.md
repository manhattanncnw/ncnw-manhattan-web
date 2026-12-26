# Milestone 2 — Member Portal, Public Pages & CMS Foundations

**Status:** In Progress (Code Complete — Pending Final Content & Assets)
**Branch:** Merged to `main` (from `cms_wrk`)
**Stack:** Next.js 16.5.1 (Turbopack, Cache Components), Supabase (Auth, Postgres, RLS, Storage)

---

## Completed & Live

### 1. Public Website Structure
- **Homepage (`/`):** Filtered **Upcoming Events** section displaying public General Body Meetings in `America/New_York` time.
- **Events (`/events`):** Month and List views with **Download All (.ics)** calendar export (`ncnw-manhattan-calendar.ics`) and `/api/calendar/feed`.
- **Membership (`/membership`):** Outbound links to national membership (`ncnw.org/membership/`), Manhattan Section Annual Dues (**$31.52** via PayPal), and Donate options (**$26 / $51.92 / $77 / Other**).
- **About & Programs (`/about`, `/programs`, `/programs/[slug]`):** Layout scaffolding and dynamic program routes live.

### 2. Member & Leadership Portal (`/dashboard`)
All five dashboard modules are built, wrapped in `<Suspense>` for Next.js 16 Cache Components, and linked from `/dashboard`:
- **Member Calendar & RSVPs (`/dashboard/calendar`):** Interactive calendar with RSVP toggling (`Going` / `Cancel RSVP`), edit, delete, and plain-text location / Zoom link support.
- **Committee Workspace (`/dashboard/committee`, `/dashboard/committee/[slug]`):** Role-based workspaces (`super_admin`, `admin`, `chair`, `member`) with status counters (`Drafts`, `Pending Approval`, `Published`), approval submission, and inline event creation.
- **Events & Proposals Hub (`/dashboard/events`):** Centralized command center (`EventsCommandCenterClient`) featuring:
  - **All Events** tab (searchable, filterable by committee/status/visibility, with Duplicate, Publish/Unpublish, and Delete).
  - **Pending Approvals** queue for `draft` and `pending_approval` events.
  - **Propose / Create Event** builder with recurrence generator, Public vs. Members Only toggle, registration link, and proposal notes for leadership.
- **Photo & Flyer Uploader (`/dashboard/media`):** Supabase Storage (`media` bucket) uploader (`MediaUploaderClient`) supporting JPG, PNG, WebP, GIF, and PDF (up to 10 MB) organized into `flyers`, `gallery`, `social`, and `documents` folders with image previews, one-click **Copy URL**, and Delete.
- **Survey & Form Links (`/dashboard/forms`):** Directory (`FormLinksManagerClient`) for external RSVP, volunteer, feedback, and survey links with category/status filters, archive/restore, and one-click **Copy URL**.

### 3. UI/UX Polish & Refactors
- **Auth-Aware Navbar (`src/components/Navbar.tsx`):** Dynamically swaps **Member Login** (`/login`) to **Dashboard** (`/dashboard`) based on live Supabase auth state on desktop and mobile.
- **Loading Skeleton (`src/app/dashboard/loading.tsx`):** Smooth transition skeleton across `/dashboard` and all portal sub-routes.
- **Simplified Location Inputs:** Removed `NycVenueAutocomplete` in favor of plain text location / Zoom link inputs across `EventsCommandCenterClient`, `CommitteeWorkspaceClient`, and `MemberCalendarClient`.

---

## Remaining Items to Complete Milestone 2

### Pending Content (Copy & Leadership Info)
- [ ] **President's Message** — Replace placeholder text (*"This space is reserved for the President's welcome message."*) on `/`.
- [ ] **NCNW National History** — Add final approved copy to `/about`.
- [ ] **Manhattan Section History** — Add final approved copy to `/about`.
- [ ] **Executive Committee** — Add officer names, titles, and bios/headshots to `/about`.

### Pending Media Assets
- [ ] **Program Card Photos** — Replace `PHOTO COMING SOON` placeholders on `/programs` and `/programs/[slug]` by pulling approved photos from the private Google Drive **Photos Archive** and uploading them via `/dashboard/media`.

### Optional / Verification Follow-Ups
- [ ] Confirm **Supabase SQL** has been executed in production for:
  - `media` storage bucket and RLS policies
  - `form_links` table and RLS policies
- [ ] Run one end-to-end smoke test upload in `/dashboard/media` and one saved link in `/dashboard/forms`.

---

## Parked for Future Milestones (Back Burner)
- **Google Drive Photos Archive** quick-link banner or integration inside `/dashboard/media`.
- **Phase 2 Events Hub:** Attach flyer URLs from `/dashboard/media` directly inside `/dashboard/events` and committee workspaces.
- **Phase 3 Email Alerts:** Resend notifications for submitted event proposals and published announcements.