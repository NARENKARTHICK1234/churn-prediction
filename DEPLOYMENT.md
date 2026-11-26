# ChurnIQ – Deployment Guide

> **Stack:** React + Vite (frontend) · FastAPI + Python 3.12 (backend) · SQLite (ephemeral)  
> **Strategy:** Single Docker container on Render (Free tier) — FastAPI serves both the API and the compiled React SPA.

---

## 1. GitHub Upload

```bash
# From the project root (INTERNSHIP PROJECT 2/)
git add .
git commit -m "feat: add Render deployment configuration"
git push origin main
```

---

## 2. Render Deployment (Step-by-Step)

### Step 1 – Create a Render account
Go to [https://render.com](https://render.com) → **Sign Up with GitHub**.

### Step 2 – New Web Service
1. Click **New +** → **Web Service**
2. Choose **"Build and deploy from a Git repository"**
3. Connect your GitHub account and select **`NARENKARTHICK1234/churn-prediction`**
4. Click **Connect**

### Step 3 – Configure the service

| Field | Value |
|---|---|
| **Service Name** | `churniq-retention-platform` |
| **Region** | Oregon (US West) |
| **Branch** | `main` |
| **Runtime** | **Docker** |
| **Dockerfile Path** | `./Dockerfile` *(auto-detected)* |
| **Instance Type** | **Free** |

### Step 4 – Environment Variables
In the **Environment** tab, add:

| Key | Value |
|---|---|
| `ENVIRONMENT` | `production` |

> `PORT` is injected automatically by Render — do **not** set it manually.

### Step 5 – Health Check
- **Health Check Path:** `/api/health`

### Step 6 – Deploy
Click **Create Web Service**. Render will:
1. Pull your code from GitHub
2. Build the Docker image (Node 20 builds React → Python 3.12 serves everything)
3. Start uvicorn and check `/api/health`

Your public URL will be: `https://churniq-retention-platform.onrender.com`

---

## 3. Backend Configuration

| Item | Detail |
|---|---|
| Framework | FastAPI 0.115.5 |
| Server | Uvicorn (standard) |
| Start Command | `uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT` |
| Health Endpoint | `GET /api/health` |
| Static Files | `frontend/dist/` served by FastAPI |
| Database | SQLite (ephemeral — reinitialised on each restart) |
| Sample Data | Auto-generated on startup via `load_sample_dataset()` |

---

## 4. Frontend Configuration

| Item | Detail |
|---|---|
| Framework | React 18 + Vite 5 |
| Build Command | `npm run build` (runs `tsc && vite build`) |
| Output Dir | `frontend/dist/` |
| API Calls | Relative `/api/...` — no VITE_API_URL needed (same origin) |
| SPA Routing | FastAPI `/{full_path:path}` catch-all serves `index.html` |

---

## 5. Required Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | Auto-set by Render | `10000` | Do not set manually |
| `ENVIRONMENT` | Yes | `development` | Set to `production` on Render |

---

## 6. Free Tier Limitations

| Limitation | Impact |
|---|---|
| **Ephemeral filesystem** | SQLite DB and uploaded CSVs are lost on restart. Sample dataset is auto-regenerated on startup. User-uploaded files are lost on restart. |
| **Cold starts** | Free service sleeps after 15 min inactivity. First request takes ~30 s to wake up. |
| **750 hrs/month** | One free service runs continuously for the month. |
| **No persistent disk** | ML models retrain from sample data after each restart (~10–15 s). |

---

## 7. Troubleshooting

### Build fails: `npm: not found`
The Dockerfile uses a multi-stage build — ensure `Dockerfile` is at the **repo root** and committed to GitHub.

### `/api/health` returns 502
Backend is still starting. Wait 60 s and retry. Check **Logs** tab on Render dashboard.

### `ModuleNotFoundError: No module named 'backend'`
Ensure the start command is `uvicorn backend.app.main:app` (not `app.main:app`). The Docker `WORKDIR` is `/app` which contains `backend/`.

### Charts / Dashboard shows no data
On first load, the sample dataset is being generated. Wait 5–10 s and refresh. If the issue persists, click **Load Sample Data** on the Upload page.

### ML predictions not working
Models are retrained on first prediction after a restart. The first prediction call may take 15–30 s — this is normal on the free tier.

### CORS errors in browser console
Not expected (single-service architecture). If they appear, check that the browser is hitting the Render URL (not localhost).

---

## 8. Production Testing Checklist

- [ ] `GET /api/health` → `{"status": "healthy", ...}`
- [ ] Landing page loads at `https://churniq-retention-platform.onrender.com`
- [ ] Dashboard loads with sample data
- [ ] Charts and visualisations render
- [ ] Upload a CSV dataset
- [ ] Analytics page shows churn breakdown
- [ ] ML → Train model → view performance metrics
- [ ] Predict churn for a single customer
- [ ] Retention recommendations load
- [ ] Download PDF / Excel report
- [ ] All navigation routes work (no 404)
- [ ] Site is responsive on mobile viewport

---

## 9. Local Development

```bash
# Backend
.\venv\Scripts\activate
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload

# Frontend (separate terminal)
cd frontend
npm run dev
# → http://localhost:5173
```

---

## 10. Re-deploying After Changes

```bash
git add .
git commit -m "your message"
git push origin main
# Render auto-deploys on every push to main
```
