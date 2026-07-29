# Mboacare Backend

This repository contains the Mboacare platform:

| Folder | Stack | Status |
|--------|-------|--------|
| [`backend/`](backend/) | FastAPI + MongoDB + JWT + Cloudflare R2 | **Current** |
| [`admin/`](admin/) | React + Vite + TypeScript | **Current** |
| [`api/`](api/) | Node/Express + Firebase | Legacy (reference only) |
| [`mboacare_admin/`](mboacare_admin/) | Flutter admin | Legacy (reference only) |

Old Firebase/Firestore data is **not** migrated. New MongoDB databases start empty.

## Quick start

### API

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # macOS/Linux
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Create an admin:

```bash
python -m app.scripts.create_admin --email admin@mboacare.com --password 'YourSecurePass'
```

API docs: http://localhost:8000/docs

### Admin

```bash
cd admin
npm install
cp .env.example .env
npm run dev
```

Admin UI: http://localhost:5173

## Deploy

- **API**: Railway service from `backend/` with MongoDB plugin + env vars (see `backend/.env.example`). R2 stays on Cloudflare.
- **Admin**: Build with `npm run build` and host `admin/dist` statically (Railway, Cloudflare Pages, etc.).

## License

MIT
