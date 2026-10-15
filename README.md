# Genealogy Management System

**Repository:** `genealogy-management-system`  
**GitHub description:** A genealogy management platform for managing family trees, members, and family relationships.

A modern web app for building and managing family trees (gia phả): members, relationships, collaboration roles, biographies, and visual pedigree views. Product branding in-app may surface as **Dòng Tộc Việt Nam** .

---

## Features

- **Family trees** — create, list, update, and archive trees
- **Members** — profiles, life status, addresses (hometown / current / grave), avatars
- **Relationships** — parent/child, spouse, and related edge types
- **Pedigree views** — interactive tree graph, expandable list, map overview
- **Collaboration** — roles (Owner, Admin, Editor, Contributor, Viewer), invitations, memberships
- **Biographies** — timeline milestones per member and per user profile
- **Auth** — login, register, profile, 2FA hooks, password flows (API or demo)
- **Demo mode** — full client-side fake backend for local demos without a live API

---

## Tech stack

| Layer     | Stack                                          |
| --------- | ---------------------------------------------- |
| Framework | [Next.js](https://nextjs.org/) 16 (App Router) |
| UI        | React 19, Tailwind CSS 4, Radix UI             |
| Data      | TanStack Query, Axios                          |
| Forms     | React Hook Form, Yup                           |
| Tree viz  | react-d3-tree                                  |
| Language  | TypeScript                                     |

---

## Requirements

- **Node.js** 20+ (recommended)
- **yarn** or **npm**

---

## Getting started

```bash
git clone https://github.com/<your-org>/genealogy-management-system.git
cd genealogy-management-system

yarn install
# or: npm install

yarn dev
# App: http://localhost:6789
```

| Script                  | Description                                               |
| ----------------------- | --------------------------------------------------------- |
| `yarn dev`              | Dev server on port **6789**                               |
| `yarn build`            | Production build (`output: "standalone"` when configured) |
| `yarn start`            | Start production server                                   |
| `yarn lint`             | ESLint                                                    |
| `yarn build:standalone` | Build + zip standalone bundle                             |
| `yarn og:image`         | Regenerate Open Graph image (1200×630)                    |

---

## Demo mode

On the `demo` branch (or when `DEMO_MODE` is `true` in `lib/public-env.ts`), the app **does not call the real API**. Auth, trees, members, uploads, and master data are served from an in-memory / `localStorage` store.

### Sample accounts

Password for all accounts: **`Demo@123`**

| Email                | Role                    |
| -------------------- | ----------------------- |
| `admin@dongtoc.com`  | Owner — full access     |
| `editor@dongtoc.com` | Editor — manage members |
| `viewer@dongtoc.com` | Viewer — read only      |

The login screen lists these accounts for one-click fill.

To connect a real backend, set `DEMO_MODE = false` and configure API env vars (below).

---

## Environment

Create `.env.local` (or use hosting env vars):

```bash
# Public site origin (metadata / sitemap)
NEXT_PUBLIC_SITE_URL=https://dongtoc.com

# Backend API base (no trailing slash required)
NEXT_PUBLIC_API_BASE_URL=https://api.example.com
```

Defaults live in `lib/public-env.ts` (`DEFAULT_SITE_ORIGIN`, `DEFAULT_API_BASE_URL`, `DEMO_MODE`).

---

## Project structure (high level)

```
app/                 # Next.js App Router pages & layouts
components/          # UI, genealogy views, auth, layout
lib/
  services/          # API clients (auth, genealogy, common, …)
  demo/              # Fake store + seed (when DEMO_MODE)
  hooks/             # React Query hooks
  types/             # Shared TypeScript types
public/              # Static assets, OG image
scripts/             # Standalone zip, OG image helpers
```

---

## Screenshots

Add screenshots under `docs/` or `public/` and link them here when you publish.

---

## Contributing

1. Fork the repo and create a feature branch
2. Keep changes focused; match existing TypeScript / UI patterns
3. Run `yarn lint` before opening a PR
4. Describe the “why” in the PR body

Issues and pull requests are welcome.

---

## License

Private / proprietary unless a `LICENSE` file is added to this repository.  
If you publish as open source, add an SPDX license (e.g. MIT) and update this section.

---

## Acknowledgments

Built with Next.js, React, and the open-source libraries listed above.
