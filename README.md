# WearIt — AI-Powered Virtual Clothing Try-On

> **Luxury fashion editorial meets AI.** Upload any garment from anywhere, see it on you instantly via real-time camera overlay.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + Tailwind CSS |
| Auth | Clerk |
| Database + Storage | Supabase (PostgreSQL + Storage) |
| Payments | Stripe |
| Pose Detection | `@mediapipe/pose` (WASM, in-browser) |
| Background Removal | rembg (Python, CPU ONNX) |
| Garment Classification | CLIP via Hugging Face Inference API |
| Backend | FastAPI (Python 3.11) |
| Frontend Deploy | Vercel |
| Backend Deploy | Railway |

---

## Project Structure

```
wearit/
├── frontend/          # Next.js 14
├── backend/           # FastAPI
└── supabase/          # DB migrations
```

---

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- Accounts at: [Clerk](https://clerk.com), [Supabase](https://supabase.com), [Stripe](https://stripe.com), [Hugging Face](https://huggingface.co)

---

### 1. Database Setup (Supabase)

1. Go to [app.supabase.com](https://app.supabase.com) → New Project
2. Open **SQL Editor** → paste the contents of `supabase/migrations/001_initial.sql` → Run
3. Go to **Storage** → create two buckets:
   - `garments` (public)
   - `snapshots` (public)

---

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env.local
# Fill in all values in .env.local
npm install
npm run dev
```

**Required `.env.local` keys:**

| Key | Where to Get |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | [Clerk Dashboard](https://dashboard.clerk.com) |
| `CLERK_SECRET_KEY` | Clerk Dashboard |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | [Stripe Dashboard](https://dashboard.stripe.com) |
| `STRIPE_SECRET_KEY` | Stripe Dashboard |
| `STRIPE_WEBHOOK_SECRET` | Stripe → Webhooks (see step 5) |
| `STRIPE_PRO_PRICE_ID` | Stripe → Products (create $9.99/mo) |
| `STRIPE_BUSINESS_PRICE_ID` | Stripe → Products (create $49/mo) |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` (dev) |

---

### 3. Backend Setup

```bash
cd backend
cp .env.example .env
# Fill in .env values
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend will be at `http://localhost:8000`. Visit `http://localhost:8000/docs` for Swagger UI.

**Required `.env` keys:**

| Key | Where to Get |
|---|---|
| `SUPABASE_URL` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API |
| `HF_API_TOKEN` | [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) |
| `ALLOWED_ORIGINS` | `http://localhost:3000` (dev) |

---

### 4. Clerk Webhook (sync users to Supabase)

In the Clerk Dashboard → Webhooks → Add Endpoint:
- URL: `https://your-app.vercel.app/api/clerk/webhook`
- Events: `user.created`, `user.updated`

---

### 5. Stripe Webhook (sync payments)

```bash
# Install Stripe CLI
stripe listen --forward-to http://localhost:3000/api/stripe/webhook
# Copy the webhook signing secret → STRIPE_WEBHOOK_SECRET in .env.local
```

---

## Deployment

### Frontend → Vercel

```bash
cd frontend
npx vercel --prod
```

Set all environment variables in Vercel Dashboard → Project → Settings → Environment Variables.

### Backend → Railway

1. Push the `backend/` folder to a GitHub repo
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select your repo
4. Railway auto-detects the `Dockerfile`
5. Add environment variables in Railway Dashboard
6. Copy the Railway URL → set as `NEXT_PUBLIC_API_URL` in Vercel

---

## API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/health` | GET | Health check |
| `/extract-garment` | POST | Background removal → PNG |
| `/classify-garment` | POST | CLIP garment type + color |
| `/try-on` | POST | Batch compositing (Business API) |

### `POST /extract-garment`
```bash
curl -X POST http://localhost:8000/extract-garment \
  -F "file=@shirt.jpg" \
  --output extracted.png
```

### `POST /try-on` (Business API)
```bash
curl -X POST http://localhost:8000/try-on \
  -F "garment=@extracted.png" \
  -F "user_photo=@selfie.jpg" \
  --output result.jpg
```

---

## Business Model

| Tier | Price | Features |
|---|---|---|
| Free | $0 | 5 try-ons/month |
| Pro | $9.99/mo | Unlimited, HD, save & share |
| Business | $49/mo | API access, embed widget, white-label |

---

## Upgrade Path (Production AI)

To enable state-of-the-art try-on quality:

1. Set up a [Modal.com](https://modal.com) GPU function running IDM-VTON or OOTDiffusion
2. Replace `composite_tryon()` in `backend/services/tryon_engine.py` with an HTTP call to the Modal endpoint
3. Expected quality: photorealistic garment compositing preserving fabric texture and body shape

---

## License

MIT © 2024 WearIt
