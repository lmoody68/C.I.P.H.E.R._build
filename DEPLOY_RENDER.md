# Deploy C.I.P.H.E.R. to Render.com

This guide covers uploading the repo to GitHub and deploying a minimal FastAPI service to Render.

## 1) Prepare the Repository

1. Ensure virtual env is active.
2. Commit code and push to GitHub.

```powershell
# From the project root
git init
git add .
git commit -m "Initial commit: C.I.P.H.E.R. CLI + server skeleton"
# Create a new GitHub repo named CIPHER (or your preferred name)
# Option A (UI): Create repo on github.com and copy remote URL
# Option B (CLI): gh repo create lesli/CIPHER --private --source . --push
# Then:
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

## 2) Server Skeleton (FastAPI)

A minimal web API is included in `server/app.py` exposing:
- `GET /health` → health check
- `POST /analyze` → calls technical or cybersecurity engine
- `GET /jobs/search` → uses static job data orchestrator

Start locally:

```powershell
C:/Users/lesli/Documents/C.I.P.H.E.R._build/.venv/Scripts/python.exe -m pip install -r CIPHER_v2_Demo/requirements.txt
C:/Users/lesli/Documents/C.I.P.H.E.R._build/.venv/Scripts/python.exe -m uvicorn server.app:app --reload --port 8000
```

Open http://localhost:8000/docs to test.

## 3) Deploy on Render

Option A: Using `render.yaml` (recommended)

1. Push repo to GitHub.
2. In Render, create a new Web Service using the repo.
3. Render auto-detects `render.yaml` and provisions the service.
4. Environment (Python 3.12) and start command are configured.

Option B: Manual setup

- Build Command: `pip install -r CIPHER_v2_Demo/requirements.txt`
- Start Command: `uvicorn server.app:app --host 0.0.0.0 --port $PORT`

## 4) Environment Variables (optional)

- `CIPHER_ENABLE_AUDIO=0` (server does not use audio)
- `CIPHER_DB_URL` (for hosted DB if needed)
- `CIPHER_COLOR=1` (enable ANSI heartbeat locally)

## 5) Post-Deployment Checklist

- Verify `/health` returns `{"status":"ok"}`.
- Test `/analyze` with `issue_type` and `description`.
- Test `/jobs/search` with `title` & `location`.
- Confirm CORS enabled if a frontend will call this API.

## 6) Rollouts & CI

- Enable auto-deploy on push to `main`.
- Add GitHub Actions for tests (optional).

## 7) Next Steps

- Flesh out API endpoints to cover all CLI features.
- Add authentication (API key) and rate limiting.
- Add observability (logs, metrics) and error handling improvements.
