# BlackLabelAI – AI Receptionist Dashboard

A full-stack web app for small businesses to manage their AI receptionist settings. Built with Next.js 14, React, Tailwind CSS, and Supabase.

---

## 🚀 Quick Start (Step-by-Step)

### 1. Install Dependencies

```bash
cd blacklabelai
npm install
```

### 2. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) → click **New Project**
2. Name your project (e.g. `blacklabelai`) and set a database password
3. Wait ~2 minutes for it to spin up

### 3. Run the Database Schema

1. In Supabase Dashboard → **SQL Editor** → **New Query**
2. Copy the entire contents of `supabase/schema.sql`
3. Paste it in and click **Run**
4. You should see: *"Success. No rows returned"*

### 4. Set Up Environment Variables

```bash
cp .env.local.example .env.local
```

Then open `.env.local` and fill in your values from Supabase:
- Go to Supabase → **Settings** → **API**
- Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- Copy **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### 5. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to the login page.

### 6. Create Your First Account

- Click **Sign up** and register with an email/password
- Check your email for a confirmation link (Supabase sends this automatically)
- Click the link, then sign in

---

## 📁 Project Structure

```
blacklabelai/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx        ← Login form
│   │   └── signup/page.tsx       ← Registration form
│   ├── (dashboard)/
│   │   ├── layout.tsx            ← Sidebar shell + auth guard
│   │   ├── dashboard/page.tsx    ← Overview stats
│   │   ├── profile/page.tsx      ← Business info editor
│   │   ├── hours/page.tsx        ← Hours of operation
│   │   ├── services/page.tsx     ← Services/menu editor
│   │   ├── calls/page.tsx        ← Call log with filters
│   │   └── messages/page.tsx     ← Customer messages & orders
│   ├── layout.tsx                ← Root layout (fonts, global styles)
│   ├── globals.css               ← Tailwind + custom styles
│   └── page.tsx                  ← Redirects to /login
├── components/
│   ├── ui/
│   │   ├── Button.tsx            ← Reusable button (gold, outline, ghost, danger)
│   │   ├── Card.tsx              ← Dark card container
│   │   └── Input.tsx             ← Input + Textarea with labels
│   └── Sidebar.tsx               ← Navigation sidebar
├── lib/
│   ├── supabase.ts               ← Supabase client setup
│   └── types.ts                  ← TypeScript interfaces
├── supabase/
│   └── schema.sql                ← All DB tables + RLS policies
└── .env.local.example            ← Environment variable template
```

---

## 🗄️ Database Tables

| Table | Purpose |
|-------|---------|
| `business_profiles` | Business name, phone, address, description |
| `hours_of_operation` | Mon-Sun open/close times |
| `services` | Menu items or services with prices |
| `call_logs` | Call history with summaries |
| `customer_messages` | Messages/orders/appointments from callers |

**Row Level Security (RLS)** is enabled on every table — users can only see and edit their own data.

---

## 🔌 Connecting a Real AI Phone System

This dashboard is designed to work with an AI phone system (e.g. Bland.ai, Vapi, Retell AI). To connect one:

1. Use the Supabase **service role key** (from Settings → API) in your AI phone backend
2. When a call ends, insert a row into `call_logs` with the user's `user_id`
3. When a caller leaves a message or order, insert into `customer_messages`

The dashboard will display everything in real time.

---

## 🛠️ Customization Tips

- **Colors**: Edit `tailwind.config.ts` → `colors.brand` to change the gold/dark theme
- **Fonts**: Change the Google Fonts imports in `app/layout.tsx`
- **Add fields**: Edit the form in `profile/page.tsx` and add columns to `schema.sql`
- **Real-time updates**: Add `supabase.channel(...).on('postgres_changes', ...)` to any page

---

## 📦 Tech Stack

- **Next.js 14** (App Router) — React framework
- **Tailwind CSS** — Utility-first styling
- **Supabase** — PostgreSQL database + authentication
- **Lucide React** — Icon library
- **TypeScript** — Type safety throughout
