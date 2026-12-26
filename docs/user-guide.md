# NCNW Manhattan Section — Member Portal User Guide

Welcome to the **NCNW Manhattan Section Member Portal**. This guide walks you through signing in, using the member calendar, managing committee events and media, reviewing proposals, and accessing confidential governance documents.

---

## 1. Signing In (Passwordless Magic Link)

There are **no passwords** to remember or reset.

1. Click **Member Login** in the top navigation bar (or visit `/login`).
2. Enter the **verified email address** associated with your financial membership.
3. Click **Send Magic Link**.
4. Open your email inbox and click the sign-in link sent from the Section.
5. You will be signed in automatically and redirected to **`/dashboard`**. The top-right navigation link will change from **Member Login** to **Dashboard**.

> **Trouble signing in?** Make sure you are using the exact email address on file with the Section's financial roster, and check your Spam/Junk folder if the email does not arrive within a minute or two.

---

## 2. General Financial Members (`/dashboard`)

Once signed in, your dashboard displays the tools available for your role.

### Member Calendar & RSVPs (`/dashboard/calendar`)
- View upcoming published events, including **member-only venue street addresses and Zoom links** that are hidden from the public website.
- Click **RSVP — Going** to register for an event, or **Going (Cancel RSVP)** to update your status.

### Survey & Form Links (`/dashboard/forms`)
- Browse active Section surveys, volunteer sign-ups, intake forms, and feedback links organized by category and committee.

---

## 3. Committee Chairs

In addition to all member features, Committee Chairs have access to workspace and publishing tools.

### Committee Workspace (`/dashboard/committee`)
- Open your assigned committee workspace to track items by status:
  - **Drafts** — private work-in-progress items (including any items returned for revisions).
  - **Pending Approval** — submitted for Executive Board / President review.
  - **Published** — live on the calendar (and visible on the public website if marked **Public**).

### Events & Proposals Hub (`/dashboard/events`)
- Use the **Propose / Create Event** tab to draft a new event or workshop:
  - Enter the title, committee (or **Section-Wide**), date/time, location or Zoom link, and optional registration link.
  - Choose visibility: **Public** (visible on the public site once published, with non-public venues masked) or **Members Only** (visible only inside the signed-in portal).
  - Add optional **proposal notes** for the President / Executive Board.
  - Submit as **Pending Approval** when ready for review.
- Use the **All Events** tab to search, filter, duplicate, edit, or manage your committee's events.

### Photo & Flyer Uploader (`/dashboard/media`)
- Upload event flyers, photos, and PDFs (JPG, PNG, WebP, GIF, or PDF — up to 10 MB per file).
- Organize uploads into folders: **flyers**, **gallery**, **social**, or **documents**.
- Click **Copy URL** to paste a file's public link into an event, email, or form.

### Survey & Form Links (`/dashboard/forms`)
- Add new external RSVP, Google Form, Jotform, or Eventbrite links for your committee.
- Tag links by committee, set audience (**Public** / **Members Only**), archive old links, or copy URLs in one click.

---

## 4. Bylaws & Audit Committees (`/dashboard/vault`)

Authorized members of the **Bylaws Committee** and **Audit Committee** (along with Section Admins) have access to the **Confidential Governance Vault**.

- Files are stored in a **private, restricted storage bucket** separated into **Bylaws Committee** and **Audit Committee** folders.
- Click **Upload** to store PDFs, Word docs, spreadsheets, or text records (up to 20 MB per file).
- Click **Open (5m Link)** to generate a secure, temporary download link. Each link **expires automatically after 5 minutes** to protect sensitive records.
- Do not forward or share raw download links outside authorized committee members.

---

## 5. Executive Board / Section Admins

In addition to all tools above, `super_admin`, `admin`, and `section_admin` accounts have access to executive oversight tools.

### Executive Approval Queue (`/dashboard/approvals`)
- **Pending tab:** Review all events and proposals submitted by committees (`pending_approval`).
  - Click **Approve & Publish** to immediately publish an item.
  - Click **Request Revisions** to enter feedback notes and return the item to **Draft** so the chair sees the stamped feedback.
- **Drafts tab:** View drafts across all committees, including items awaiting chair revisions.
- **Published tab:** Review live items or click **Move Back to Pending** if an event needs to be temporarily pulled for updates.
- **Audit Logging:** Every approval, revision request, and unpublish action is recorded automatically in the immutable **`audit_logs`** table (actor, timestamp, action, item title, and notes).

### Confidential Governance Vault (`/dashboard/vault`)
- Executive/Section Admins can view, upload, open (via 5-minute signed URLs), and delete records across both the **Bylaws Committee** and **Audit Committee** folders.

---

## 6. Quick Reference by Role

| Feature / Route | Public Visitor | Financial Member | Committee Chair | Bylaws / Audit Member | Executive / Section Admin |
| --- | :---: | :---: | :---: | :---: | :---: |
| Public Website (`/`, `/about`, `/programs`, `/events`, `/membership`) | Yes | Yes | Yes | Yes | Yes |
| Member Calendar & RSVPs (`/dashboard/calendar`) | — | Yes | Yes | Yes | Yes |
| Committee Workspace (`/dashboard/committee`) | — | — | Yes | Yes (if chair) | Yes |
| Events & Proposals Hub (`/dashboard/events`) | — | — | Yes | Yes (if chair) | Yes |
| Photo & Flyer Uploader (`/dashboard/media`) | — | — | Yes | Yes (if chair) | Yes |
| Survey & Form Links (`/dashboard/forms`) | — | View | Manage | Manage (if chair) | Manage |
| Confidential Vault (`/dashboard/vault`) | — | — | — | Assigned Folder | Both Folders |
| Executive Approval Queue (`/dashboard/approvals`) | — | — | — | — | Yes |

---

## Need Help?

For login issues, role/committee updates, or technical support, contact the Website & Social Media Committee at **Techmanhattanncnw@gmail.com**.
