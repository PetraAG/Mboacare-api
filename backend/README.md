# Mboacare API (FastAPI)

New backend for Mboacare: FastAPI + MongoDB + JWT + Cloudflare R2.

## Setup

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env with MongoDB, JWT secrets, SMTP, R2
```

## Run locally

```bash
uvicorn app.main:app --reload --port 8000
```

- Health: http://localhost:8000/health
- Docs: http://localhost:8000/docs

## Create admin

```bash
python -m app.scripts.create_admin --email admin@mboacare.com --password 'YourSecurePass' --name Admin
```

## Railway

1. Create a Railway project and add a MongoDB plugin.
2. Deploy this `backend/` folder as a service.
3. Set env vars from `.env.example` (`MONGODB_URL` from the plugin, JWT secrets, SMTP, R2).
4. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

## Auth notes

- Register sends a verification email (or skips send if SMTP is empty; use verify token from logs/docs in dev, or the seed admin).
- Login requires `email_verified=true`.
- Admin routes require `role=admin`.
