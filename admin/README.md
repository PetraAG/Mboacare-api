# Mboacare Admin (React + Vite)

Admin dashboard for moderating hospitals, blogs, notifications, and users.

## Setup

```bash
cd admin
npm install
cp .env.example .env
# Set VITE_API_URL to your FastAPI base URL
```

## Run

```bash
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
```

Serve `dist/` via Railway static hosting, Cloudflare Pages, or any static host.

## Login

Use an admin account created via the backend seed script:

```bash
cd ../backend
python -m app.scripts.create_admin --email admin@mboacare.com --password 'YourSecurePass'
```
