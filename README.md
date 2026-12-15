# rom.hub

Platform to catalog devices, ROMs, projects and releases with changelogs.
Admins and maintainers manage everything in a dashboard, and anyone can browse the public area.

## Stack

- Next.js (App Router) + TypeScript + pnpm
- Drizzle + Postgres
- Better Auth (email/password + GitHub, admin plugin for roles)
- shadcn/ui + Tailwind CSS
- Changesets for versioning

## Roles

| Role | Can |
|---|---|
| admin | approve catalog and requests, manage roles, edit the approved catalog, ROM status, notices |
| maintainer | suggest catalog items, manage their own projects and releases |
| user | browse the public area, request device support, report bugs |

New accounts start as `user`.

## Getting started

Requirements: Node, pnpm, Docker.

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create the env file and fill in the values:

   ```bash
   cp .env.example .env
   ```

3. Start Postgres:

   ```bash
   docker compose up -d
   ```

4. Run the migrations:

   ```bash
   pnpm db:migrate
   ```

5. Start the dev server:

   ```bash
   pnpm dev
   ```

## Environment variables

| Variable | Description |
|---|---|
| `DOCKER_PG_*` | Postgres container settings (`compose.yml`) |
| `DATABASE_URL` | Postgres connection string |
| `BETTER_AUTH_SECRET` | Auth secret (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | Public app URL |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | GitHub OAuth app |
| `ALLOW_REGISTRATION` | `true` enables sign-up |
| `NEXT_PUBLIC_TIMEZONE` | IANA time zone for site dates |
| `CLOUDFLARED_READY_URL` | Optional: cloudflared `/ready` URL, shown on `/status` |

## Scripts

| Script | Description |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm lint` / `pnpm format` | ESLint / Prettier |
| `pnpm db:generate` | Generate migrations from the schema |
| `pnpm db:migrate` | Apply migrations |

## Deploy

The app runs on a self-hosted server with pm2 (`ecosystem.config.cjs`, standalone build on port 6900), behind a Cloudflare Tunnel.
The `deploy.yml` workflow runs on the Gitea runner: `db:migrate` → `build` → `pm2 reload`.
Runtime secrets live in `.env.production`.
