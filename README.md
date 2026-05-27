# Digital Wedding Invitation System (Next.js App Router)

A modern, high-performance, and feature-rich Digital Wedding Invitation system built using Next.js 16 (App Router), Prisma 7, PostgreSQL, NextAuth.js, Tailwind CSS v4, and Shadcn/UI.

---

## 🚀 Key Features

- **Public Personalized Invitations (`/invitation/[slug]`)**:
  - Uses **Incremental Static Generation (ISG)** via `generateStaticParams` for blazing-fast loading speeds.
  - Interactive cover sheet with custom guest name and category.
  - Floating ambient background music player.
  - Countdown timer, responsive wedding galleries, and RSVP forms.
  - **Incremental Static Revalidation (ISR)** for real-time guestbook wishes with tag-based invalidation (`revalidateTag("wishes")`).

- **Interactive Admin Dashboard (`/admin`)**:
  - Completely secure and protected by NextAuth credentials provider.
  - 14 modules including Settings, Schedule/Venues, Love Story, Gallery, Guest List, RSVP Logs, Wish Moderation, and Digital Gift management.
  - Visitor counter, analytics graphs, and security audit log table.
  - WhatsApp link generator for guests with pre-filled invitations.

---

## 🛠️ Technology Stack

- **Core Framework**: Next.js 16.2.6 (Turbopack, App Router)
- **Database / ORM**: PostgreSQL & Prisma 7
- **Authentication**: NextAuth.js (Auth.js) credentials-based
- **Validation**: Zod (Type-safe request validation)
- **Styling**: Tailwind CSS v4 & Shadcn/UI
- **Runtime & Pkg Manager**: Bun

---

## 📁 Directory Structure

```text
├── prisma/
│   └── schema.prisma        # Database models & relationships
├── src/
│   ├── app/                 # App Router (layouts, API routes, admin, public)
│   │   ├── admin/           # Secured Admin routes
│   │   ├── api/auth/        # NextAuth handlers
│   │   ├── invitation/      # ISG public guest invitation pages
│   │   ├── login/           # Admin sign-in screen
│   │   └── page.tsx         # Main landing page
│   ├── components/          # Shared components (Shadcn/UI & invitation client)
│   ├── lib/
│   │   ├── actions/         # Next.js Server Actions (settings, wishes, rsvp, etc.)
│   │   ├── auth.ts          # NextAuth configuration
│   │   ├── prisma.ts        # Prisma client singleton helper
│   │   ├── utils.ts         # Tailwind merger helper
│   │   └── validations/     # Zod data validation schemas
│   └── index.css            # Global CSS styles (Tailwind v4 imports)
└── next.config.ts           # Remote image domains & strict-mode configuration
```

---

## ⚙️ Getting Started (Local Development)

### 1. Install Dependencies
Make sure you have [Bun](https://bun.sh) installed:
```bash
bun install
```

### 2. Configure Environment Variables
Create a `.env` file at the project root based on `.env.example`:
```ini
DATABASE_URL="postgresql://user:password@localhost:5432/wedding_db?schema=public"
NEXTAUTH_SECRET="your-32-character-random-secret"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Generate Database Client & Sync Schema
```bash
bun x prisma db push
```

### 4. Run Development Server
```bash
bun run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Demo Mode (Database Fallback)

If the PostgreSQL database is offline or not configured yet, the app **automatically falls back to Demo Mode** so you can view all pages and test the admin dashboard interface seamlessly:

- **Admin Login Credentials**:
  - Email: `admin@wedding.com`
  - Password: `admin123`
- **Sample Guest Invitation**:
  - Route: `/invitation/budi-santoso`

---

## 📦 Production Build

To build and compile optimized outputs for deployment:
```bash
bun run build
bun run start
```
