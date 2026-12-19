# NCNW Manhattan Section — Web Platform

Official web platform and committee management portal for the **National Council of Negro Women, Inc. — Manhattan Section**

This repository replaces the Section's static legacy page with a modern, accessible public website and a secure, role-based Committee Portal.

---

## Institutional Custody & Governance

- **Repository Owner:** `manhattanncnw` (`Techmanhattanncnw@gmail.com`) — holds permanent administrative custody of this repository, cloud hosting (Vercel), database/auth/storage (Supabase), and transactional email (Resend).
- **Pro Bono Engineering:** Contributed by **Tanesha Fuller (`tef3573`)** via feature branches and Pull Requests reviewed and merged into `main`.
- **Governance Policy:** See [`src/doc/governance.md`](src/doc/governance.md) for ownership, access control, and succession guidelines.
- **Milestone Reports:** See [`docs/milestone-1-report.md`](docs/milestone-1-report.md).

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React, TypeScript
- **Styling:** Tailwind CSS (Official NCNW Pantone palette: Purple `#3C1361`, Gold `#E5A823`, Black `#101820`, Peach `#FFBE9F`, Orange `#FE5000`, Ivory `#FDFCF7`)
- **Icons:** Lucide React
- **Backend, Auth & Storage:** Supabase (PostgreSQL, Row-Level Security, SSR magic-link auth, `public-media` & `confidential-vault` buckets)
- **Transactional Email:** Resend SMTP
- **Hosting & CI/CD:** Vercel (automated preview & production deployments)

---
