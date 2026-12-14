# Repository Governance & Ownership Architecture

## 1. Organizational Custody (`manhattanncnw`)
The **National Council of Negro Women, Inc. — Manhattan Section** retains sole ownership and administrative custody of:
- Official GitHub repository (`manhattanncnw/ncnw-manhattan-web`) and `main` branch merges
- Production cloud accounts (Vercel, Supabase, Resend) registered under `Techmanhattanncnw@gmail.com`
- Organizational domain registration, DNS records, and production database/media assets

## 2. Software Engineering (`tef3573`)
Application features, UI/UX components, and system integrations are contributed pro bono by **Tanesha Fuller (`tef3573`)** via feature branches (`feat/*`, `fix/*`) and Pull Requests reviewed and merged into `main` by `manhattanncnw`.

## 3. Issue & Milestone Tracking
- **`owner:ncnw-infra`**: Institutional infrastructure, database provisioning, DNS cutover, and governance documentation (`manhattanncnw`).
- **`owner: tanesha-dev`**: Full-stack software engineering features and Pull Requests (`tef3573`).
EOF