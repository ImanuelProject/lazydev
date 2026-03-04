<div align="center">

# ⚡ LazyDev

**Direktori Tools Otomatisasi Terkurasi untuk Developer Indonesia**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma)](https://prisma.io)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com)

[Demo](#demo) • [Fitur](#-fitur) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [Docker](#-docker) • [Arsitektur](#-arsitektur)

</div>

---

## 🎯 Tentang

**LazyDev** adalah platform terkurasi untuk menemukan, membandingkan, dan memilih tools otomatisasi yang paling cocok untuk tim dan arsitektur kamu. Hemat waktu riset — langsung temukan tool yang tepat.

## ✨ Fitur

| Fitur | Deskripsi |
|-------|-----------|
| 🔍 **Smart Search** | Pencarian real-time dengan debounce & live dropdown |
| 📊 **Perbandingan Tools** | Side-by-side comparison dengan feature matrix |
| 🏷️ **Kategori** | Filter tools berdasarkan kategori |
| 💰 **Pricing Filter** | Free, Freemium, Paid, Open Source |
| 🛡️ **Admin Panel** | CRUD tools, kategori, dan perbandingan |
| 🔐 **Auth** | NextAuth.js dengan role-based access |
| 🎨 **Dark Mode** | Premium dark theme dengan glassmorphism |
| 📱 **Responsive** | Mobile-first, works on all devices |

## 🛠 Tech Stack

```
Frontend     → Next.js 16 (App Router) + TypeScript + CSS Variables
Backend      → Next.js API Routes + Prisma ORM
Database     → PostgreSQL (Supabase / Docker)
Auth         → NextAuth.js v5 (Credentials + JWT)
Deployment   → Docker / Vercel
```

## 🚀 Quick Start

### Prerequisites

- Node.js 22+
- PostgreSQL (atau gunakan [Docker](#-docker))

### 1. Clone & Install

```bash
git clone https://github.com/ImanuelProject/lazydev.git
cd lazydev
npm install
```

### 2. Environment Variables

```bash
cp .env.example .env
# Edit .env dengan kredensial database kamu
```

### 3. Database Setup

```bash
npx prisma migrate dev    # Jalankan migrasi
npx prisma db seed        # Isi data awal
```

Admin user default (bisa diubah via env `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`):

- Email: `admin@lazydev.id`
- Password: `admin123`

### 4. Run

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) 🎉

## 🐳 Docker

Jalankan **semuanya** (PostgreSQL + App + pgAdmin) dengan satu command:

```bash
docker compose up -d --build
```

| Service | URL | Credentials |
|---------|-----|-------------|
| **App** | [localhost:3000](http://localhost:3000) | — |
| **PostgreSQL** | `localhost:5432` | `lazydev` / `lazydev_secret` |
| **pgAdmin** | [localhost:5050](http://localhost:5050) | `admin@lazydev.id` / `admin123` |

```bash
# Seed database
docker compose exec app npx prisma db seed

# View logs
docker compose logs -f app

# Stop
docker compose down
```

## 📐 Arsitektur

```
src/
├── app/                    # Next.js App Router
│   ├── (public pages)      # Homepage, Search, Tool Detail, Compare, Category
│   ├── admin/              # Admin Panel (Tools, Categories, Comparisons)
│   ├── api/                # REST API Routes
│   └── login/              # Authentication
├── components/             # Shared UI Components
│   ├── ui.tsx              # PricingBadge, ToolCard, Breadcrumb, PageLayout
│   ├── layout.tsx          # Navbar, Footer
│   ├── search-bar.tsx      # Interactive Search
│   └── providers.tsx       # Session Provider
├── features/               # Business Logic (Services)
│   ├── tools/
│   ├── categories/
│   └── comparisons/
├── lib/                    # Utilities
│   ├── auth.ts             # NextAuth Config
│   ├── prisma.ts           # Prisma Client
│   ├── validators.ts       # Zod Schemas
│   └── api-helpers.ts      # API Response Helpers
└── types/                  # TypeScript Types
```

## 📜 API Endpoints

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| `GET` | `/api/tools` | List tools (search, filter, paginate) | Public |
| `GET` | `/api/tools/:slug` | Detail tool | Public |
| `GET` | `/api/categories` | List kategori | Public |
| `GET` | `/api/comparisons` | List perbandingan | Public |
| `GET` | `/api/compare/:slug` | Detail perbandingan | Public |
| `POST` | `/api/admin/tools` | Buat tool baru | Admin |
| `PUT` | `/api/admin/tools/:id` | Update tool | Admin |
| `DELETE` | `/api/admin/tools/:id` | Hapus tool | Admin |
| `POST` | `/api/admin/categories` | Buat kategori | Admin |
| `PUT` | `/api/admin/categories/:id` | Update kategori | Admin |
| `DELETE` | `/api/admin/categories/:id` | Hapus kategori | Admin |
| `POST` | `/api/admin/comparisons` | Buat perbandingan | Admin |
| `PUT` | `/api/admin/comparisons/:id` | Update perbandingan | Admin |
| `DELETE` | `/api/admin/comparisons/:id` | Hapus perbandingan | Admin |

## 📝 Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Start production
npm run db:migrate   # Run migrations
npm run db:seed      # Seed database
npm run db:studio    # Open Prisma Studio
npm run db:reset     # Reset database
```

## 📄 License

MIT © [ImanuelProject](https://github.com/ImanuelProject)

## Keamanan

Gunakan `AUTH_TRUST_HOST=1` untuk environment lokal jika muncul error UntrustedHost.
Jangan commit `.env` ke repo. Ganti `NEXTAUTH_SECRET`, `AUTH_SECRET`, dan password admin sebelum deploy publik.



Gunakan `AUTH_TRUST_HOST=1` untuk environment lokal jika muncul error UntrustedHost.

Jangan commit `.env` ke repo. Ganti `NEXTAUTH_SECRET
AUTH_TRUST_HOST` dan password admin sebelum deploy publik.

