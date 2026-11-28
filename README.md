# viii

A simple personal app to create quick redirects, plain text, and JSON endpoints from `/admin` without touching code.

## What it does

- **Redirect** (`/my-app` -> `https://example.com`)
- **Plain Text** (`/t/version` -> `v1.0.0`)
- **JSON** (`/z/info` -> `{"status":"ok"}`)

Everything is managed in a password-protected `/admin` page and stored in MongoDB.

## Setup

1. Copy `.env.example` to `.env.local` and fill in your values:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/viii
ADMIN_PASSWORD=your-password
SESSION_SECRET=a-long-random-secret-string
```

2. Install dependencies and run:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) or go to [http://localhost:3000/admin](http://localhost:3000/admin) to manage endpoints.
