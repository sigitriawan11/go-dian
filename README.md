# Go Dian — Smart Team Order Management

A production-grade internal SaaS application for managing team meal orders, employee balances, and payment tracking.

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 3.4 + CSS Variables
- **UI**: shadcn/ui components
- **Database**: PostgreSQL 15 + Prisma 5 ORM
- **Auth**: iron-session (cookie-based)
- **Forms**: React Hook Form 7 + Zod 3
- **Charts**: Recharts 2.12
- **State**: Zustand
- **Notifications**: Sonner

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL 15 (local or remote)
- npm or yarn

## ⚡ Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment

Copy the example env file and configure:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/godian_db"
SESSION_SECRET="your-super-secret-key-minimum-32-chars-here!!"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Create PostgreSQL database

```sql
CREATE DATABASE godian_db;
```

Or using CLI:

```bash
createdb godian_db
```

### 4. Push schema to database

```bash
npm run db:push
```

### 5. Seed with sample data

```bash
npm run db:seed
```

This creates:
- 1 admin user (admin@godian.com / admin123)
- 5 employees with varying balances
- 5 vendors (including same-name vendors at different locations)
- 10 orders (mix of statuses)
- 3 payment records

### 6. Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔐 Default Login

```
Email:    admin@godian.com
Password: admin123
```

## 📁 Project Structure

```
src/
├── app/
│   ├── (auth)/login/       ← Login page
│   ├── (dashboard)/        ← Protected routes
│   │   ├── page.tsx        ← Dashboard
│   │   ├── orders/         ← Orders management
│   │   ├── employees/      ← Employee management
│   │   ├── vendors/        ← Vendor management
│   │   └── payments/       ← Payment tracking
│   └── api/                ← API routes
├── components/
│   ├── layout/             ← Sidebar, Topbar
│   ├── dashboard/          ← Stat cards, Charts
│   ├── orders/             ← Orders table, dialogs
│   ├── employees/          ← Employees table, TopUp
│   ├── vendors/            ← Vendors table
│   └── payments/           ← Payments table, Upload
├── lib/
│   ├── db.ts               ← Prisma client
│   ├── session.ts          ← Auth session
│   ├── utils.ts            ← Helpers (formatRupiah etc.)
│   └── validations/        ← Zod schemas
├── store/
│   └── ui.store.ts         ← Zustand sidebar state
└── types/
    └── index.ts            ← TypeScript types
```

## 🗄️ Database Commands

```bash
# Push schema changes
npm run db:push

# Re-seed database
npm run db:seed

# Open Prisma Studio (GUI)
npm run db:studio

# Regenerate Prisma client
npm run db:generate
```

## 💡 Key Features

### Orders
- Create orders with employee + vendor selection
- Set price to mark as completed
- Auto-deducts from employee balance if sufficient
- Creates payment record if balance insufficient

### Employees
- Track balance (color-coded: green/amber/red)
- Top-up balance via dialog
- View total order count

### Vendors
- Same vendor name allowed at different locations
- Full CRUD with duplicate prevention

### Payments
- Upload transfer proof (local file storage)
- Admin verify/reject workflow
- Auto-marks order as PAID when verified

## 🎨 Design System

- **Dark mode only** (#0A0A0F base)
- **Primary accent**: #7C6FFF (purple)
- **Fonts**: Sora (UI) + JetBrains Mono (numbers)
- **Currency**: Indonesian Rupiah (Rp)

## 🔒 Security

- Session-based auth with iron-session
- bcrypt password hashing (12 rounds)
- All API routes protected by session check
- Middleware protects all dashboard routes

## 📦 Production Build

```bash
npm run build
npm start
```

## 🌐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ |
| `SESSION_SECRET` | Secret for iron-session (min 32 chars) | ✅ |
| `NEXT_PUBLIC_APP_URL` | App base URL | Optional |
