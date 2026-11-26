# viii

A small, lightweight endpoint management platform for personal use. Create, configure, and manage dynamic public endpoints (Redirects, Plain Text, and JSON) on-the-fly from an authenticated admin dashboard without modifying codebase files.

## Features

- **Three Dynamic Endpoint Types**:
  - **Redirect**: 302 redirect visitors to any configured external or internal destination URL.
  - **Plain Text**: Returns raw plain text with `Content-Type: text/plain`.
  - **JSON**: Returns structured JSON responses with `Content-Type: application/json` and schema validation.
- **Admin Dashboard**:
  - Live metric counters (Total Endpoints, Active, Disabled).
  - Search and filter endpoints by path, type, or payload.
  - One-click copy public endpoint URL to clipboard.
  - Toggle enabled/disabled state without deleting.
  - Interactive creation and editing modal with automatic JSON formatting.
- **Security & Authentication**:
  - Password-protected administration via `jose` signed JWT sessions.
  - Stored in `HttpOnly`, `SameSite=Lax`, `Secure` cookies.
  - Server-side route handler and middleware protection.
  - Non-authenticated public endpoint resolution.
- **Database Backed**:
  - MongoDB with Mongoose connection pooling for Next.js App Router.
  - Duplicate path protection and system path reservation (`/admin`, `/api`, etc.).

## Tech Stack

- **Framework**: Next.js 16 (App Router) & React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB & Mongoose
- **Authentication**: `jose` (JWT)
- **Package Manager**: `pnpm`

## Getting Started

### 1. Prerequisites

- Node.js 18.17+ or 20+
- `pnpm`
- Running MongoDB instance (local or remote)

### 2. Environment Setup

Copy `.env.example` to `.env.local` and configure your credentials:

```bash
cp .env.example .env.local
```

Example `.env.local`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/viii
ADMIN_PASSWORD=your-secure-admin-password
SESSION_SECRET=super-secret-key-at-least-32-characters-long
```

### 3. Install Dependencies

```bash
pnpm install
```

### 4. Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) for the public portal, or navigate to [http://localhost:3000/admin](http://localhost:3000/admin) to log into the management console.

### 5. Production Build

```bash
pnpm build
pnpm start
```

## Endpoint Examples

- **Redirect**: `/my-app` &rarr; `https://github.com/my-user/repo` (HTTP 302)
- **Plain Text**: `/t/version` &rarr; `v2.4.1` (`text/plain`)
- **JSON**: `/z/app-info` &rarr; `{"status":"operational","uptime":99.98}` (`application/json`)
