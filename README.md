# VLOCK STUDIO by RC

**Premium Architecture · Interiors · Construction platform** — a full-stack Next.js application
with a public editorial website, a private Client Portal and a complete Admin Console.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion,
Recharts, Drizzle ORM and PostgreSQL — with an embedded Postgres (PGlite) for zero-setup local
development.

---

## Quick start

```bash
npm install
cp .env.example .env.local     # then set a strong JWT_SECRET
npm run dev                    # http://localhost:3000
```

The database is created automatically on first request:
- **No `DATABASE_URL` set** → embedded PostgreSQL (PGlite) stored in `./data/vlock-db`.
- **`DATABASE_URL` set** (e.g. on Render) → real PostgreSQL; schema is applied via the
  generated migrations in `./drizzle/` on first boot, then seeded if empty.

### "PGlite failed to initialize properly" error

This is **not** a `node_modules` issue — it means the embedded database folder
`./data/vlock-db` is corrupted or incompatible (e.g. copied from another machine/OS,
or left over from a crashed run). The app now detects this automatically: it backs up
the bad folder, resets it and reseeds. You can also do it manually:

```bash
npm run db:reset     # wipes ./data/vlock-db — recreated + reseeded on next start
```

No need to delete `node_modules` for this error. If resetting doesn't help, your
environment can't load the WASM engine — set `DATABASE_URL` to a real PostgreSQL
instance instead (see Deployment).

## Demo accounts (dev seed)

| Role        | Email                 | Password     |
| ----------- | --------------------- | ------------ |
| Super admin | admin@vlockstudio.in  | Vlock@2026   |
| Admin       | ops@vlockstudio.in    | Vlock@2026   |
| Client      | client@vlockstudio.in | Client@2026  |
| Client 2    | client2@vlockstudio.in| Client@2026  |

Demo credentials are shown on the login screens for convenience and must be changed before
public production launch.

### Sign in / Sign up

- The public navbar has **Sign In** (/login) and **Sign Up** (/signup) buttons.
- **Sign up** creates a client account (role always `CLIENT`, enforced server-side),
  signs the user in automatically and redirects to their dashboard.
- If a login succeeds but the page does not move: it is usually the browser
  dropping the session cookie on plain `http`. The app now only sets the `Secure`
  cookie flag on https (override with `COOKIE_SECURE=true|false`).

## Scripts

```bash
npm run dev        # development server
npm run build      # production build
npm run start      # production server
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npx drizzle-kit generate   # regenerate migrations after schema changes
```

## Architecture

```
src/
├── app/
│   ├── (public pages)   /  /projects /projects/[slug] /services /services/[slug]
│   │                     /about /journal /materials /before-after
│   │                     /contact /consultation /estimate /login /privacy /terms
│   ├── admin/           Admin Console (login-gated, sidebar, full CRUD)
│   ├── dashboard/       Client Portal (login-gated, ownership-scoped)
│   └── api/             Route handlers: auth, public, admin, client, upload, files
├── components/          UI primitives, public sections, admin + dashboard widgets
├── db/
│   ├── schema.ts        Drizzle schema (users, projects, services, materials, leads,
│   │                    appointments, milestones, documents, invoices, payments,
│   │                    conversations, messages, testimonials, journal, settings…)
│   └── seed.ts          Demo data (projects, featured, services, materials, reviews…)
├── lib/
│   ├── auth.ts          JWT (jose) sessions, bcryptjs hashing, role guards
│   ├── db.ts            Singleton DB connection (PGlite / Postgres) + migrations + seed
│   ├── pdf.ts           Branded invoice & receipt PDFs (pdfkit)
│   └── upload.ts        Validated file uploads (MIME + extension + size)
└── middleware.ts        Server-side route protection for /admin and /dashboard
```

## Security model

- **Never trust the frontend.** Every admin API requires an authenticated `ADMIN`/`SUPER_ADMIN`
  role; every client API derives the client from the session and scopes queries by ownership
  (`clientId = session.userId`) — a client can never read another client's projects,
  documents, invoices, conversations or appointments.
- JWT in an httpOnly, SameSite=Lax cookie. Passwords hashed with bcryptjs, never returned.
- File uploads validate MIME type **and** extension and size; document downloads are
  ownership-checked server-side.
- Middleware redirects unauthenticated users away from `/admin/*` and `/dashboard/*`.

## Studio details (fixed)

- **Address:** Roseville Sky, 511, Nikol - Naroda Rd, opp. Pushkar Icon, New Naroda, Nikol,
  Ahmedabad, Gujarat 382350, India
- **Google Maps:** https://maps.app.goo.gl/J57NjhC2WA5532ho9
- Contact email/phone are optional — shown only when configured via `NEXT_PUBLIC_CONTACT_*`.

## Deployment (Render)

```bash
npm install
npm run build
npm start
```

Set environment variables in the Render dashboard:
`DATABASE_URL` (PostgreSQL), `JWT_SECRET`, `NEXT_PUBLIC_SITE_URL`, and optionally
`NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_BUSINESS_HOURS`.
