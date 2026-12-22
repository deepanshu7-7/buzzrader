# BizRadar Project Guide

> A code-oriented guide to the BizRadar repository: what it does, how its parts fit together, how to run it, and where to make changes.

## 1. What this project is

BizRadar is a web application for managing a business workspace and monitoring market and government tender information. It combines:

1. **Business operations:** customers, products, projects/tasks, quotations, invoices/payments, expenses and suppliers.
2. **Business analytics:** dashboard summaries and a profit-margin report.
3. **Market intelligence:** manually maintained competitor and regional price-tracking records.
4. **Opportunity radar:** government tender records, tenant-specific match/bookmark state, and pipeline metrics.

The codebase has a Next.js browser UI, a FastAPI JSON API, and SQLAlchemy persistence. A local development configuration uses SQLite. Docker Compose describes PostgreSQL-backed deployment and also starts Redis. The current backend code does not use Redis. The tender synchronizer currently works from a fixed in-repository sample feed; it is not a live scraper or an AI service.

## 2. Repository map

```text
bizradar_all/
├── README.md                   # Original product overview and quickstart
├── DOCUMENTATION.md            # This detailed project guide
├── docker-compose.yml          # PostgreSQL, Redis, backend, frontend
├── bizradar.db                 # Root-level SQLite file (not the backend default)
├── backend/
│   ├── app/
│   │   ├── main.py             # FastAPI app, startup initialization, health/root
│   │   ├── api/v1/api.py       # API router composition
│   │   ├── api/v1/endpoints/   # HTTP handlers by feature
│   │   ├── core/               # Settings, auth dependencies, security helpers
│   │   ├── db/                 # SQLAlchemy engine/session and demo seed
│   │   ├── models/             # SQLAlchemy tables and relationships
│   │   └── schemas/            # Pydantic request/response types
│   ├── scripts/sync_tenders.py # Fixed tender feed + match and notification generation
│   ├── tests/                  # pytest and direct test scripts
│   ├── requirements.txt
│   └── Dockerfile
└── frontend/
    ├── src/app/                # Next App Router pages (one page per route)
    ├── src/components/         # Shared authenticated shell/navigation
    ├── src/lib/api.ts          # Browser API client and endpoint wrappers
    ├── src/lib/AuthContext.tsx # Session, tenant selection, theme state
    ├── src/lib/types.ts        # Frontend domain interfaces
    ├── package.json
    └── Dockerfile
```

Generated/vendor directories such as `frontend/node_modules`, `.next`, and Python cache directories are not source modules.

## 3. Architecture and request lifecycle

### Frontend

Next.js 14 App Router renders pages from `frontend/src/app`. `layout.tsx` installs the global CSS and wraps the app in `AuthProvider`. Operational pages use `AppLayout`, which provides the sidebar and top bar, redirects unauthenticated users to `/login`, and routes users without a business to onboarding. `Sidebar.tsx` hides navigation links for disabled modules through `hasModule`.

`src/lib/api.ts` is the single browser HTTP client. It prefixes requests with `NEXT_PUBLIC_API_URL` (default `http://127.0.0.1:8000/api/v1`), reads `bizradar_token` and `bizradar_active_business_id` from local storage, and sends `Authorization: Bearer ...` and `X-Business-ID` headers. On a 401 it clears the token and redirects to login (except on login/register paths). API responses are decoded as JSON; API errors become JavaScript `Error`s.

`AuthContext.tsx` restores a session with `/auth/me` and `/businesses/`, chooses a stored business if it is still in the membership list, otherwise chooses the first. Login stores the returned token and selects the first listed business. Switching workspaces stores its ID and reloads the browser so following requests use the new tenant header. Theme preference is stored separately as `bizradar_theme`.

### Backend

`app/main.py` creates the FastAPI application, configures CORS, includes the v1 router under `/api/v1`, and initializes the schema/demo data from its lifespan startup hook. Interactive OpenAPI is at `/docs`, ReDoc at `/redoc`; `/` reports app status and `/health` returns a simple health response.

Each feature endpoint module owns its routes and SQLAlchemy work. The normal tenant request flow is:

1. `get_current_user` reads a bearer token and validates its JWT signature/expiry, then loads an active user.
2. `get_tenant_context` chooses `business_id` query parameter or `X-Business-ID`; if none was supplied, it chooses the first active membership.
3. The dependency verifies an active membership in the selected business, loads the business and enabled module keys, and returns a `TenantContext` (user, business, membership, role, modules).
4. Route handlers scope tenant-owned queries by `ctx.business.id` and serialize with Pydantic response models.

`require_role([...])` can add role checks to a route. The role helpers distinguish owner, admin/owner, and manager-or-higher. Role enforcement is endpoint-specific, not an automatic permission policy on every route.

## 4. Technologies and configuration

### Backend dependencies

Python 3.11 container; FastAPI, Uvicorn, SQLAlchemy 2, Pydantic, PyJWT, bcrypt, psycopg2, requests, pytest and httpx. `alembic` is a dependency, but this repository does not include an Alembic migration directory; startup uses SQLAlchemy `create_all` instead.

### Frontend dependencies

Node 20 container; Next.js 14, React 18, TypeScript, Tailwind CSS, Lucide icons, Recharts, clsx and tailwind-merge. `npm run lint` maps to `next lint`; `npm run build` creates the production build.

### Backend environment variables

| Variable | Use | Default / Compose value |
|---|---|---|
| `DATABASE_URL` | SQLAlchemy connection string | SQLite at `backend/bizradar.db`; Compose PostgreSQL URL |
| `SECRET_KEY` | JWT signing secret | Development fallback in `core/config.py`; Compose currently supplies a fixed value |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT lifetime | 10080 minutes (7 days) in Python; Compose supplies same |
| `BACKEND_CORS_ORIGINS` | Intended allowed origins | Python config currently hardcodes a list including `*`; Compose sets an environment value, but `config.py` does not read that variable |

### Frontend environment variable

`NEXT_PUBLIC_API_URL` sets the API base URL. Without it, browser requests go to `http://127.0.0.1:8000/api/v1`. Compose sets `http://backend:8000/api/v1`; because this is a `NEXT_PUBLIC_` value embedded during the frontend build, verify the browser can resolve/reach that hostname in the deployment environment.

## 5. Running the project

### Local development (PowerShell)

Start the backend in one terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m app.db.init_db
uvicorn app.main:app --reload --port 8000
```

Start the frontend in another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. API docs: `http://localhost:8000/docs`.

The `python -m app.db.init_db` module should be run from `backend` so imports resolve and the configured SQLite file is used. The app also calls `init_db` at server startup. The seeder creates tables, checks for the demo owner email, and seeds demo rows only when that user is absent. It does not behave as a repeatable reset or migration system.

### Docker Compose

From repository root:

```powershell
docker compose up --build
```

The Compose file starts PostgreSQL 15, Redis 7, the API on host port 8000, and the UI on host port 3000. PostgreSQL persists in the named `postgres_data` volume. Compose exposes PostgreSQL on 5432 and Redis on 6379. The backend waits for PostgreSQL health and Redis startup, though no backend code currently connects to Redis. Stop with `Ctrl+C`; use `docker compose down` to stop/remove containers. Removing the database volume destroys its persisted database data.

### Demo accounts

The seed creates these accounts with the shared password `Password123!`:

- `owner@bizradar.in` — Rajesh Sharma
- `manager@bizradar.in` — Ananya Verma
- `employee@bizradar.in` — Vikram Patel

These are local/demo credentials and must not be used as production credentials. Three sample businesses are seeded; memberships and role assignments can be inspected in `backend/app/db/init_db.py`.

## 6. Product pages and routes

### Public and account pages

| URL | Source | Purpose |
|---|---|---|
| `/` | `app/page.tsx` | Marketing landing page |
| `/about`, `/features`, `/pricing`, `/contact`, `/privacy`, `/terms` | matching `app/<route>/page.tsx` | Product/marketing information |
| `/login`, `/register` | matching page files | Sign-in and account creation |
| `/forgot-password`, `/reset-password` | matching page files | Demo password reset flow |
| `/onboarding` | `app/onboarding/page.tsx` | Create business workspace and select modules |

### Workspace pages

| URL | Main function |
|---|---|
| `/dashboard` | Financial, operations and intelligence summary |
| `/crm` | Customer list, record creation and customer 360 view |
| `/products` | Product/service/material catalog and stock updates |
| `/projects` | Projects and project tasks |
| `/quotations` | Quotations and conversion to invoice |
| `/invoices` | Invoices and payment recording |
| `/expenses` | Expense entry/listing |
| `/inventory` | Inventory view (based on product stock) |
| `/market-intel` | Competitor and market price records |
| `/opportunities` | Government tender search, match display and application-state actions |
| `/team` | Business team management |
| `/settings` | Business profile and module configuration |

The sidebar contains a Suppliers link to `/suppliers`, and the API supports supplier records, but this repository has no `frontend/src/app/suppliers/page.tsx`; that URL therefore has no corresponding App Router page. The README also mentions capabilities such as phone verification, live tender sources, and full multi-step flows; use the code and API schemas as the authoritative implementation details.

## 7. HTTP API reference

All feature routes below are prefixed with `/api/v1`. Most business-data routes require a valid bearer token and an active workspace membership. `X-Business-ID` selects the workspace. Some handlers accept a `business_id` query parameter through the shared tenant dependency; the header is the normal frontend convention. Visit `/docs` for exact request/response schemas and parameter definitions.

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/register` | Create user and return token |
| POST | `/auth/login` | Authenticate and return token/business summary |
| GET | `/auth/me` | Current user and active memberships |
| POST | `/auth/forgot-password` | Generate a local demo reset token |
| POST | `/auth/reset-password` | Validate token and change password |
| POST | `/onboarding/setup` | Create business, membership and selected modules |
| GET | `/businesses/` | List businesses the user belongs to |
| GET, PUT | `/businesses/current` | Read/update current workspace profile |
| POST | `/businesses/modules` | Replace/update enabled module set |
| GET | `/businesses/team` | List workspace team |
| POST | `/businesses/team/invite` | Add/invite a team member (see implementation for account behavior) |
| GET, POST | `/customers/` | List/create customers; list supports search/status/type filters |
| GET, PUT, DELETE | `/customers/{id}` | Read/update/delete customer |
| GET | `/customers/{id}/360` | Customer plus related business activity summary |
| GET, POST | `/products/` | List/create products; filters include search/type/category/low stock |
| GET, PUT, DELETE | `/products/{id}` | Read/update/delete product |
| POST | `/products/{id}/stock-adjust` | Adjust product stock |
| GET, POST | `/projects/` | List/create projects; supports search/status/customer filters |
| GET | `/projects/{id}` | Project details and tasks |
| POST | `/projects/{id}/tasks` | Add project task |
| PUT | `/projects/{id}/tasks/{task_id}` | Update task status |
| GET, POST | `/quotations/` | List/create quotations |
| POST | `/quotations/{id}/convert-to-invoice` | Convert quotation to invoice |
| GET, POST | `/invoices/` | List/create invoices |
| POST | `/invoices/{id}/payments` | Record a payment |
| GET, POST | `/expenses/` | List/create expenses |
| DELETE | `/expenses/{id}` | Delete expense |
| GET, POST | `/suppliers/` | List/create suppliers |
| DELETE | `/suppliers/{id}` | Delete supplier |
| GET, POST | `/market-intel/competitors` | List/create competitors |
| GET | `/market-intel/prices`, `/market-intel/price-tracks` | List market price tracks |
| POST | `/market-intel/prices` | Create a price track |
| GET | `/market-intel/summary` | Market-intelligence aggregates |
| GET | `/opportunities/tenders` | List/filter tenders with tenant match state |
| POST | `/opportunities/tenders/{id}/action` | Save/apply/dismiss/reset tender state |
| GET | `/opportunities/metrics` | Tender counts and pipeline estimate |
| GET | `/analytics/dashboard` | Dashboard KPI/chart data |
| GET | `/analytics/reports/profit-margin` | Profit/margin report |
| GET | `/notifications/` | List workspace notifications |
| POST | `/notifications/{id}/read` | Mark one notification read |
| POST | `/notifications/read-all` | Mark all workspace notifications read |

## 8. Data model and relationships

Every ORM table is declared in `backend/app/models/entities.py`. Most operational and intelligence data is owned by a business via `business_id`. Government tender rows form a shared catalogue; per-business state is kept separately in `TenderMatch`.

| Entity/table | What it stores / important relations |
|---|---|
| `User` | Login identity, bcrypt password hash, active/verified flags, optional reset/verification tokens; relates to memberships |
| `Business` | Workspace identity/profile, category, GSTIN, locale/currency, plan and subscription fields; owns memberships, modules and operations data |
| `BusinessMembership` | User-to-business link, role, optional permission text, active flag |
| `BusinessModule` | Module key and enabled flag per business; `settings_json` is reserved for module settings |
| `Customer` | CRM contact, address/GSTIN/type/status/notes; can relate to projects, quotes and invoices |
| `Product` | Catalog/service/material data, SKU, purchase/selling prices, GST, units, current stock and minimum alert |
| `Project` | Work item, customer, budget/dates/status/progress; owns tasks and can be linked to invoices/expenses |
| `ProjectTask` | Project checklist/task, assignee text, due date, status and priority |
| `Quotation` / `QuotationItem` | Customer estimate and line items with quantity, unit price, GST, totals and status |
| `Invoice` / `InvoiceItem` | Customer bill, optional project, totals, due date/payment status and item rows |
| `Payment` | Payment against invoice, date/mode/reference; contributes to invoice settlement state |
| `Expense` | Business cost, category, date, payment, tax-deductible flag and optional supplier/project links |
| `Supplier` | Vendor contact/category/rating; relates to expenses |
| `PurchaseOrder` | Supplier purchase record with dates/status and `items_json`; defined in ORM, with no dedicated purchase-order endpoint in current API router |
| `Competitor` | Manually entered competitor profile and notes |
| `MarketPriceTrack` | Product/category/region, min/average/max, own price, unit and trend snapshot |
| `GovernmentTender` | Shared procurement listing, deadline, value, EMD, authority, location, summaries and portal URL |
| `TenderMatch` | Business-specific tender score/reasons/bookmark state (`new`, `saved`, `applying`, `dismissed`) |
| `Notification` | Business-specific message/type/read state and optional UI link |

Database fields are described directly in the ORM. Money and prices currently use floating point columns, rather than fixed-precision decimal columns. Relationship cascades and `ondelete` behaviors are declared in the model; SQLite foreign key enforcement should be considered separately when testing deletion behavior.

## 9. Authentication, tenant boundaries, and roles

Passwords are hashed with bcrypt. Login returns a JWT signed with HS256; tokens carry user ID as `sub` and an expiry. The API client stores the bearer token in browser local storage. The shared user dependency rejects missing/invalid/expired tokens and inactive users.

Tenant isolation is implemented by the shared `TenantContext` dependency and by filtering feature queries with the active business ID. A supplied business ID must have an active membership for the current user or the request returns 403. Tenant-scoped queries must continue to use the context business ID when adding endpoints; object IDs alone must never grant cross-business access.

Roles are stored as strings: `owner`, `admin`, `manager`, `employee`. `require_role` is applied only where a handler declares it. Check each endpoint before assuming a role restriction. The `permissions` membership field is stored as text but the shared authorization code primarily checks the role; it does not parse the field as a fine-grained policy engine.

The demo registration flow marks users verified immediately. Password reset creates a short reset token and returns it in the response to support local evaluation; no email delivery service is wired. These behaviors are suitable for a demo, not a production identity workflow.

## 10. Seed data and tender synchronizer

On backend startup, `init_db` calls SQLAlchemy `create_all`, then seeds demo users, businesses, memberships, modules, CRM/operations data, sample market information, tender examples/matches and notifications if the demo owner is absent. The seed is idempotent only through that single-owner existence check. It is not a general migration system and does not reconcile partially created data.

`backend/scripts/sync_tenders.py` contains a static `NEW_TENDERS_FEED`, inserts/refreshes those sample tenders, calculates a compatibility score from business category, location, authority and presence of GSTIN, then adds/updates `TenderMatch` rows. Newly created high-score matches can create notifications. Run from `backend` with:

```powershell
python -m scripts.sync_tenders
```

The synchronizer must be explicitly run; it is not scheduled by FastAPI or Compose. Despite product language describing live portal feeds, current code has sample records and fixed data, not portal polling or AI document understanding.

## 11. Tests and quality checks

Tests live under `backend/tests`: auth, business operations, intelligence, tenant isolation, and a direct test script. The README's direct command is `python tests/test_direct.py` from `backend`. Pytest-based files can be run from `backend` with `python -m pytest`. The project has no frontend test suite in the package scripts. Per the repository's existing guidance, do not treat a successful build or demo seed as proof that every advertised product workflow is implemented.

## 12. Development guide: where to change things

- **Add/edit an API route:** edit the relevant `backend/app/api/v1/endpoints/<feature>.py`; define/adjust Pydantic schemas in `schemas/domain.py`; register any new endpoint module in `api/v1/api.py`.
- **Add/edit a database entity:** update `models/entities.py`, ensure it is imported so `create_all` sees it, and update seed data if useful. For durable deployments, add a real migration process rather than relying on `create_all` to change existing tables.
- **Add/edit the UI:** page in `frontend/src/app/<route>/page.tsx`; shared shell/navigation in `components`; API calls and types in `src/lib/api.ts` and `src/lib/types.ts`.
- **Add a business module:** keep module keys consistent between onboarding, `BusinessModule`, API response, sidebar checks, and any server-side module authorization that should be enforced. Sidebar hiding is a UI affordance; the backend must enforce important restrictions.
- **Add data to a tenant:** derive the business from `TenantContext`, validate related record ownership, and include business scoping on reads, writes and deletes.

## 13. Known implementation gaps and operational cautions

These are observations from the current repository, not promises about deployment:

- `core/config.py` does not load `BACKEND_CORS_ORIGINS` from the environment; its default list includes `*`. Treat CORS as needing review before production.
- Python config includes a fixed fallback JWT secret, and Compose explicitly supplies a fixed secret and database password. Production deployments should inject unique secrets through a secret manager/environment and rotate them.
- Reset tokens are returned by the API for local demonstration; registration auto-verifies and there is no email/SMS provider integration.
- Redis is started by Compose but is not referenced by backend code.
- Tender feed synchronization uses hard-coded examples and requires manual invocation; no scheduler/external tender API integration is present.
- A Suppliers API exists and the sidebar points to `/suppliers`, but the matching frontend route is missing.
- `inventory` is represented by product stock fields and a UI page; there is no separate warehouse/stock-movement ledger model.
- `PurchaseOrder` exists as a model but has no registered API routes or dedicated UI page.
- No migration scripts are present despite the Alembic dependency; `create_all` creates missing tables but does not safely evolve existing schemas.
- The root `bizradar.db` and `backend/bizradar.db` are distinct files. Backend config defaults to `backend/bizradar.db`; the root database file is not selected by that default.
- Compose sets the frontend API URL to the internal Docker service name. A browser running outside the Compose network cannot resolve `backend`; confirm the built frontend's URL matches where the browser accesses the API.
- The Compose frontend Dockerfile builds at image-build time. Public Next.js environment variables need to be available at the relevant build stage to be embedded correctly.
- `health_check` returns a constant database status and does not perform a real database query.
- Some README marketing claims (phone verification, live portal feeds, full subscription management, and detailed RBAC) go beyond what the current source wires up. Confirm behavior in the implementation before relying on those claims.

## 14. Useful first-reading order

1. `README.md` for the original product intent.
2. `backend/app/main.py`, then `backend/app/api/v1/api.py` for app startup and route map.
3. `backend/app/core/deps.py` and `security.py` for auth and tenant context.
4. `backend/app/models/entities.py` and `schemas/domain.py` for persisted/request data.
5. One endpoint module, such as `customers.py`, to see the CRUD pattern.
6. `frontend/src/lib/api.ts` and `AuthContext.tsx` for client requests and session flow.
7. A page in `frontend/src/app`, followed by `AppLayout.tsx` and `Sidebar.tsx`.
8. `backend/app/db/init_db.py` and `scripts/sync_tenders.py` for sample data lifecycle.
9. `docker-compose.yml` and both Dockerfiles for container startup.

## 15. Glossary

- **Tenant / workspace:** A `Business` record selected for the current request.
- **Membership:** The authenticated user's active association and role in a business.
- **Module:** A feature key enabled for a business and exposed in its workspace UI.
- **GSTIN:** Indian Goods and Services Tax Identification Number.
- **EMD:** Earnest Money Deposit associated with a tender bid.
- **Tender match:** A business-specific score and workflow state attached to a shared tender record.
- **Customer 360:** Combined customer profile/activity view returned by the CRM API.

---

## 16. Firebase Integration & Setup Guide

BizRadar integrates Firebase for **Google Sign-In Authentication** and **Cloud Storage (branding logos & receipts)** while keeping secrets out of source control.

### Architecture
1. **Frontend Client (`frontend/src/lib/firebase.ts`)**:
   - Initializes Firebase with `NEXT_PUBLIC_FIREBASE_*` variables from `.env.local`.
   - Provides `signInWithGooglePopup()`, `signInWithFirebaseEmail()`, `registerWithFirebaseEmail()`, and `uploadToFirebaseStorage()`.
   - Graceful fallback: If Firebase credentials are not yet configured, a development mock initializes safely without throwing unhandled exceptions.
2. **Backend Token Exchange (`backend/app/api/v1/endpoints/auth.py`)**:
   - `POST /api/v1/auth/firebase-login` receives the Firebase ID token and user claims.
   - Verifies the user's identity, provisions a new `User` and default enterprise workspace if first-time sign-in, and issues the multi-tenant SaaS JWT access token.
3. **Cloud Storage**:
   - Workspace settings (`frontend/src/app/settings/page.tsx`) supports direct logo uploads to Firebase Cloud Storage, automatically attaching the URL to the business record.

### Step-by-Step Firebase Setup
1. **Create a Firebase Project:**
   - Go to [Firebase Console](https://console.firebase.google.com/) and click **Add project**. Name it e.g. `bizradar-saas`.
2. **Enable Authentication:**
   - In Firebase Console, navigate to **Build > Authentication > Sign-in method**.
   - Enable **Google** (and optionally **Email/Password**).
   - Under **Settings > Authorized domains**, ensure `localhost` is present.
3. **Register Web App & Obtain Config:**
   - Go to **Project Settings > General > Your apps** and select the Web (`</>`) icon.
   - Copy the configuration object properties into `frontend/.env.local`:
     ```env
     NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
     NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=bizradar-saas.firebaseapp.com
     NEXT_PUBLIC_FIREBASE_PROJECT_ID=bizradar-saas
     NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=bizradar-saas.appspot.com
     NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
     NEXT_PUBLIC_FIREBASE_APP_ID=1:...:web:...
     ```
4. **Enable Firebase Cloud Storage (Optional for Logo Uploads):**
   - In Firebase Console, go to **Build > Storage**, click **Get started**, and accept the default security rules for development.
5. **Start Services:**
   - Run backend on `0.0.0.0:8000` and frontend on `localhost:3000`. Users can immediately use "Continue with Google" on `/login` and `/register`.
