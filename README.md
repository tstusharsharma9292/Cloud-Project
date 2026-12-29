# CloudWise — ABES Cloud Service-Model & Cost Advisor

## 1. Project Overview
- **Project Name:** CloudWise
- **Student Name & Roll Number:** Tushar Sharma (`2500320101250`)
- **Problem Chosen:** Problem 2 · CloudWise
- **Summary:** Cloud service-model, deployment-model, monthly cost comparison, and 24-hour elasticity simulator for startups.

---

## 2. System Parameters
All system parameters from Page 1 are centralized in [`src/config/cloudwise.ts`](src/config/cloudwise.ts):

| Parameter | Value |
| --- | --- |
| Target utilisation | `70%` (`0.70`) per instance |
| Minimum instances | `1`, at every hour |
| Scale-up delay | `1 hour` (a new instance serves traffic only from the next hour) |
| Month duration | `30 days` (`720 hours`) |

Formula: `instances = max(1, ceil(requests_per_second / (instance_capacity * 0.70)))`.

---

## 3. Technical Architecture

![CloudWise Architecture Diagram](architecture-diagram.png)

```
Browser (Next.js App Router UI)
   │
   ├──► Vercel Serverless Functions (/api/*, /health)
   │       ├── /api/auth/*          (Stateless HMAC-SHA256 cookie auth)
   │       ├── /api/estimate        (Cost, recommendation & elasticity engine)
   │       ├── /api/scenarios       (CRUD for saved scenarios)
   │       ├── /api/parse-workload  (Optional Hugging Face / smart NLP autofill)
   │       └── /health              (Roll no, problem=2, git commit SHA)
   │
   └──► Neon / Supabase PostgreSQL (scenarios table via DATABASE_URL)
```

- **Frontend:** Next.js (App Router) + Tailwind CSS + Recharts on **Vercel Hobby** (**SaaS/PaaS hosting** — zero server management, automatic CDN & HTTPS).
- **Backend API:** Next.js Route Handlers running as **Vercel Serverless Functions** (**FaaS/PaaS** — stateless, scales to zero when idle, scales out per request).
- **Database:** **Neon Postgres** or **Supabase Postgres** (**DBaaS / PaaS** — persistent cloud PostgreSQL storing saved scenarios so restarts/redeploys lose no data).
- **Storage:** No separate object storage required; PDF export is generated client-side.

---

## 4. Proof of Zero Cost
- **Vercel Hobby Plan:** Free tier (100 GB bandwidth, 100 GB-hours serverless functions).
- **Neon / Supabase Free Tier:** Free Postgres database (no credit card required).
- **GitHub:** Free public repository.
- **Confirmation:** No credit or debit card was entered on any platform, and no paid or pay-as-you-go plan was started.

---

## 5. Scaling to 800 Users
- **What happens if all 800 students use the app at once:**
  1. Static UI assets are served from Vercel's global Edge CDN with zero origin load.
  2. Stateless API routes (`/api/estimate`, `/api/auth/login`) execute in isolated serverless function instances that auto-scale concurrently.
  3. **What fails first:** Database connection limits on the free-tier PostgreSQL instance (`GET/POST /api/scenarios`) if 800 concurrent requests open new TCP connections simultaneously.
  4. **How elasticity handles it:** Serverless functions scale horizontally on demand, and Neon's built-in connection pooler (PgBouncer) / `pg` pool (`max: 5` per instance) queues and multiplexes queries without exhausting Postgres connections.

---

## 6. Setup and API

### Run Locally
```bash
npm install
cp .env.example .env.local
# Set DATABASE_URL and AUTH_SECRET in .env.local
npm run dev
```

### Environment Variables (`.env.example`)
- `DATABASE_URL` — PostgreSQL connection string (Neon or Supabase)
- `AUTH_SECRET` — Secret for signing stateless HMAC session cookies
- `HF_API_TOKEN` — Optional Hugging Face Inference API token
- `ROLL_NO` — University roll number for `/health`
- `DEMO_USER_EMAIL` / `DEMO_USER_PASSWORD` — Optional extra demo evaluator account

### Demo Login Credentials
- **Evaluator:** `evaluator@abes.ac.in` / `CloudWise@2026`
- **Startup Founder:** `startup@abes.ac.in` / `Startup@2026`

### API Endpoints
- `GET /health` — Returns `{ "roll_no": "2500320101250", "problem": 2, "commit": "..." }`
- `POST /api/auth/login` — Authenticates demo/evaluator credentials and sets `httpOnly` session cookie
- `POST /api/auth/logout` — Clears session cookie
- `GET /api/auth/me` — Returns current authenticated user
- `POST /api/estimate` — Accepts workload JSON and returns recommendation, 30-day cost breakdown, elasticity simulation, mixed plan, and 48-month break-even series
- `GET /api/scenarios` — Lists saved scenarios
- `POST /api/scenarios` — Saves a scenario to Postgres and returns `/scenario/{id}`
- `GET /api/scenarios/{id}` — Fetches a saved scenario by ID
- `POST /api/parse-workload` — Converts plain-English workload description into structured workload JSON

#### Example `POST /api/estimate` Request
```json
{
  "name": "Campus Food Delivery",
  "users": 1200,
  "storageGb": 180,
  "dataOutGb": 450,
  "osControlNeeded": false,
  "dataMustStayOnCampus": false,
  "iaasSize": "medium",
  "hourlyRps": [30,18,12,10,12,20,35,65,110,140,190,420,580,490,240,150,170,230,380,620,680,510,260,90]
}
```

---

## 7. Important Links
- **Live Demo:** `<ADD_VERCEL_URL>`
- **Health Endpoint:** `<ADD_VERCEL_URL>/health`
- **GitHub Repository:** `https://github.com/tstusharsharma9292/Cloud-Project`
- **Demo Video:** `<ADD_UNLISTED_YOUTUBE_OR_DRIVE_LINK>`

---

## 8. Declaration
This project is my own individual work completed for Cloud Hackathon 2026 (Problem 2: CloudWise). AI coding assistance (Antigravity) was used to scaffold components, TypeScript calculations, and documentation, and all logic has been reviewed and verified.
