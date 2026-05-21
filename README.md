# One Peak — Financial Dashboard

A full-stack financial dashboard for the One Peak agency (Abdellatif & Zakaria).

## Stack

- **Framework**: Next.js 16 (App Router) + TypeScript
- **Database + Auth**: Supabase
- **Styles**: Tailwind CSS v4 + shadcn/ui
- **Deployment**: Vercel

---

## Setup

### 1. Clone & install

```bash
cd dashboard
npm install
```

### 2. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in your Supabase credentials from **Project Settings → API**:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### 3. Create the database

In your Supabase project, go to **SQL Editor** and run:

```
supabase/migrations/001_init.sql
```

This creates all 5 tables with RLS policies.

### 4. Create the two users

In Supabase → **Authentication → Users → Add User**:
- `abdelatif4614@gmail.com`
- `zakariarazik22@gmail.com`

### 5. Run locally

```bash
npm run dev
```

Open http://localhost:3000 — redirects to `/login`.

---

## Pages

| Route | Description |
|-------|-------------|
| `/login` | Auth page |
| `/dashboard` | KPI overview + mini tables |
| `/subscriptions` | Recurring costs by owner |
| `/clients` | Contract & payment tracking |
| `/expenses` | Shared expenses + who owes who |
| `/treasury` | Live balance, monthly history, runway |
| `/api/summary` | JSON KPI endpoint |

---

## Deploy to Vercel

1. Push to GitHub
2. Import into Vercel
3. Add the two env vars in project settings
4. Deploy

---

## Design Tokens

| Token | Value | Use |
|-------|-------|-----|
| `--op-bg` | `#0F1117` | Page background |
| `--op-card` | `#1A1D27` | Card background |
| `--op-accent` | `#6C63FF` | Purple — primary |
| `--op-teal` | `#00D4AA` | Positive numbers |
| `--op-red` | `#FF4757` | Negative / due |
| `--op-orange` | `#FFA502` | Warnings |

Fonts: **Outfit** (UI) + **JetBrains Mono** (numbers).
