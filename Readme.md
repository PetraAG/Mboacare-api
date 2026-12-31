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



## Contributing

Beginners are welcome.

1. Fork the repo and create a branch (`git checkout -b fix/short-name`).
2. Run the API and admin locally with the Quick start steps above.
3. Keep each pull request small and say what you changed and how you tested it.
4. Open an issue first if you are not sure where to start.



## License

MIT
