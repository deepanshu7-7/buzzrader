# BizRadar - Business Management & Market Intelligence Platform

> **Manage your business. Monitor your market. Find your next opportunity.**

BizRadar is a complete, scalable, multi-tenant SaaS platform built for Indian enterprises, contractors, manufacturers, interior studios, wholesalers, and retail shops.

---

## 1. Product Identity & The Four Strategic Pillars

BizRadar combines internal business management with external market radar:

```
┌────────────────────────────────────────────────────────────────────────┐
│                               BIZRADAR                                 │
├────────────────────┬────────────────────┬──────────────────────────────┤
│ PILLAR A: BUSINESS │ PILLAR B: BUSINESS │ PILLAR C: MARKET             │
│ MANAGEMENT         │ INTELLIGENCE       │ INTELLIGENCE                 │
│ • Customers (CRM)  │ • Net Profit       │ • Regional Commodity Pricing │
│ • Projects & Tasks │ • Margins Analysis │ • Competitor Radar           │
│ • Quotations       │ • Cashflow Trends  │ • Margin Optimization        │
│ • Invoices & GST   │ • Category Expense │ • Price Shift Alerts         │
│ • Inventory Stock  │   Distribution     │                              │
├────────────────────┴────────────────────┴──────────────────────────────┤
│ PILLAR D: OPPORTUNITY INTELLIGENCE & GOVERNMENT TENDERS                │
│ • Live CPWD, State PWDs, Indian Railways, GeM Portal, Smart Cities     │
│ • AI-Assisted Compatibility Match Scoring (0-100%)                     │
│ • Deadline Tracking, EMD Deposits & Bidding Pipeline                   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Multi-Tenant Architecture & Security

- **Shared Database with Business-Level Isolation:** Every tenant-owned table (`customers`, `projects`, `products`, `quotations`, `invoices`, `expenses`, `suppliers`, `competitors`, `market_price_tracks`, `notifications`) contains an indexed `business_id`.
- **Zero-Trust Tenant Verification:** The backend strictly verifies that the authenticated user (`Authorization: Bearer <token>`) holds an active `BusinessMembership` for the requested workspace (`X-Business-ID`). Tampering with IDs returns `403 Forbidden`.
- **Configurable Module Architecture:** Businesses dynamically enable only the modules relevant to their trade (e.g. Electrical Shops vs. Civil Construction Contractors).
- **Role-Based Access Control (RBAC):**
  - **Owner:** Full business workspace access, subscription plan management, team administration.
  - **Admin:** Operational oversight, team member assignment, reporting.
  - **Manager:** Customer CRM, project task delegation, quotation and invoice generation.
  - **Employee:** Assigned task execution, record viewing.

---

## 3. Technology Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, Recharts.
- **Backend:** Python, FastAPI, Pydantic, SQLAlchemy 2, SQLite (Local standalone) / PostgreSQL 15 (Docker Production).
- **Security:** Bcrypt password hashing, JWT bearer tokens, CORS protection.
- **Infrastructure:** Docker, Docker Compose, automated database seeding.

---

## 4. Pre-Seeded Indian Business Workspaces & Demo Credentials

The platform is pre-seeded with 3 realistic Indian businesses:

1. **Apex Infra & Civil Projects Ltd** (Delhi NCR) &bull; *Category: Construction Contractor*
   - Substructure piling, post-tensioned slabs, NHAI culvert rehabilitation projects.
   - Live CPWD & Maharashtra PWD high-compatibility tenders.
   - TMT Rebars and UltraTech Cement inventory & price monitoring.
2. **Vogue Spaces Interior Studio** (Mumbai) &bull; *Category: Interior Designer*
   - Turnkey penthouse fitouts, corporate offices, architectural quotations.
3. **ElectroBharat Wholesale & Retail** (Bangalore) &bull; *Category: Electrical Shop*
   - Fast-moving Havells wires, Schneider switchgear inventory, and competitor pricing radar.

### Demo User Accounts:
- **Owner Account:** `owner@bizradar.in` / `Password123!` (Rajesh Sharma)
- **Manager Account:** `manager@bizradar.in` / `Password123!` (Ananya Verma)
- **Employee Account:** `employee@bizradar.in` / `Password123!` (Vikram Patel)

*(A 1-Click quick login button is available directly on the `/login` page for evaluator convenience.)*

---

## 5. Quickstart & Local Execution

### Backend Setup:
```bash
cd backend
# Run database migrations and seeding
python app/db/init_db.py

# Run test suite
python tests/test_direct.py

# Start FastAPI server
uvicorn app.main:app --port 8000 --reload
```
API Documentation will be live at: `http://localhost:8000/docs`

### Frontend Setup:
```bash
cd frontend
# Install dependencies (already installed)
npm install

# Run development server
npm run dev
```
Open `http://localhost:3000` in your browser.

### Docker Deployment:
```bash
docker-compose up --build
```
This provisions PostgreSQL, Redis, FastAPI Backend (`:8000`), and Next.js Frontend (`:3000`).

---

## 6. Complete Page & Module Directory

- **Public Marketing Website:**
  - `/` &bull; Landing page featuring hero, 4 Pillars, industry workflows, preview testimonials, and FAQ.
  - `/about` &bull; Corporate mission and data privacy standards.
  - `/features` &bull; Detailed feature matrix across all 4 pillars.
  - `/pricing` &bull; Transparent pricing tiers (Starter, Growth, Enterprise).
  - `/contact` &bull; Inquiries and solutions desk.
  - `/privacy` &bull; DPDP Act compliant privacy policy.
  - `/terms` &bull; Terms of service and commercial SLA.
- **Authentication & Setup:**
  - `/login` &bull; Sign in with 1-click evaluator demo credentials.
  - `/register` &bull; User sign up with phone verification.
  - `/forgot-password` &bull; Token dispatch for self-serve password recovery.
  - `/reset-password` &bull; Cryptographic token credential reset.
  - `/onboarding` &bull; 6-step business onboarding wizard.
- **Enterprise Operations & Intelligence:**
  - `/dashboard` &bull; Executive financial KPIs, Recharts revenue trajectories, tender widgets.
  - `/crm` &bull; Customer directory, Customer 360 drawer, and account history.
  - `/products` &bull; Catalog, SKU, GST rates, stock adjustments, and low-stock alerts.
  - `/projects` &bull; Work orders, milestones, task checklists, and budget utilization.
  - `/quotations` &bull; GST line-item estimates with 1-click invoice conversion.
  - `/invoices` &bull; GST tax invoices, overdue markers, and payment settlement recording.
  - `/expenses` &bull; Operating costs categorized and linked to projects and vendors.
  - `/inventory` &bull; Warehouse stock balances, reorder warnings, and supplier ratings.
  - `/market-intel` &bull; Regional commodity prices and competitor monitoring matrix.
  - `/opportunities` &bull; Live government tender radar with AI match scoring and bidding pipeline.
  - `/team` &bull; Workspace access control and employee role assignments.
  - `/settings` &bull; Business profile, GSTIN, and modular architecture toggle.

---

## 7. Private GitHub Upload & Vercel Deployment

### A. Push to a Private GitHub Repository
Secrets (`.env`, `.env.local`), dependencies (`node_modules/`), and local databases (`*.db`) are excluded via [.gitignore](.gitignore).

1. Create a **Private** repository on GitHub (e.g., `bizradar`).
2. Initialize and push from `D:\PROJECTS\bizradar\bizradar_all`:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial private release of BizRadar"
   git remote add origin https://github.com/<your-username>/bizradar.git
   git push -u origin main
   ```
   *(Or open `D:\PROJECTS\bizradar\bizradar_all` in **GitHub Desktop** and publish as a **Private repository**.)*

### B. Unified Single-Click Deployment on Vercel (Frontend + Backend Together)
Root [vercel.json](vercel.json) configures **Vercel Services** so both `frontend` (Next.js) and `backend` (FastAPI) deploy together on one domain (`/api/*` → FastAPI, `/*` → Next.js):

1. In **Vercel → Add New → Project**, import `deepanshu7-7/bizradar_all` keeping **Root Directory** as `./` and **Application Preset** as `Services`.
2. Add Environment Variables:
   - `SECRET_KEY`: A strong random JWT signing secret
   - `FIREBASE_PROJECT_ID`: `bizradar-saas`
   - `DATABASE_URL` *(recommended for persistent production data)*: PostgreSQL URL from Neon / Supabase / Vercel Postgres *(if omitted, uses temporary `/tmp/bizradar.db` demo storage)*
   - `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`
3. Click **Deploy**.
4. Once live, add `<your-app>.vercel.app` in **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works on your live site.
