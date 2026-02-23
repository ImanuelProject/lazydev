# Blueprint Proyek: LazyDev

## Deskripsi Proyek
**LazyDev** adalah sebuah platform direktori dan komparasi *tools* otomatisasi yang dirancang khusus untuk Software Engineer, DevOps, dan IT Professional. Aplikasi ini dibangun untuk menyelesaikan masalah *paradox of choice* dengan mengkurasi, mengkategorikan, dan membandingkan berbagai alat bantu otomatisasi (seperti CI/CD, *Infrastructure as Code*, *E2E Testing*, hingga *Scripting*) di satu tempat terpusat.

**Nilai Utama (Core Value):**
Membantu developer menghemat waktu berjam-jam dari membaca forum atau dokumentasi hanya untuk meriset *tool* mana yang paling cocok untuk arsitektur dan kebutuhan tim mereka.

**Fitur Utama MVP:**
* **Katalog Terkurasi:** Daftar *tools* otomatisasi modern lengkap dengan deskripsi, model harga (*pricing*), dan tautan dokumentasi resmi.
* **Komparasi Side-by-Side:** Fitur perbandingan langsung antara dua alat (misal: *Terraform vs Ansible* atau *GitHub Actions vs GitLab CI*) beserta ringkasan objektifnya.
* **Pros & Cons Terstruktur:** Poin kelebihan dan kekurangan dari masing-masing alat berdasarkan kasus penggunaan nyata.

---

## 1. Tech Stack (T3 Stack Variant)

* **Framework Frontend & Backend:** Next.js (App Router, React Server Components)
* **Bahasa Pemrograman:** TypeScript
* **Styling & UI Library:** Tailwind CSS + shadcn/ui
* **Database:** PostgreSQL (di-host via Neon.tech atau Supabase)
* **ORM (Object-Relational Mapping):** Prisma
* **Autentikasi:** NextAuth.js (Auth.js v5)
* **Validasi:** Zod
* **Deployment & CI/CD:** Vercel

---

## 2. Struktur Direktori (Pragmatic Clean Architecture)

Pisahkan logika bisnis dari UI untuk skalabilitas dan kemudahan *maintenance*.

```text
/ (Root Directory)
├── prisma/
│   ├── schema.prisma           # Definisi skema database dan relasi
│   └── seed.ts                 # Script seed data awal
│
├── src/
│   ├── app/                    # 1. PRESENTATION LAYER (Pages & Routing Next.js)
│   │   ├── api/
│   │   │   ├── tools/          # REST API Endpoints untuk Tools
│   │   │   │   ├── route.ts
│   │   │   │   └── [slug]/route.ts
│   │   │   ├── categories/     # REST API Endpoints untuk Categories
│   │   │   │   └── route.ts
│   │   │   ├── compare/        # REST API Endpoints untuk Comparisons
│   │   │   │   └── [slug]/route.ts
│   │   │   └── admin/          # REST API Endpoints untuk Admin CRUD
│   │   │       └── tools/
│   │   │           ├── route.ts
│   │   │           └── [id]/route.ts
│   │   ├── tools/
│   │   │   └── [slug]/page.tsx # Halaman UI Detail Tool (Server Component)
│   │   ├── compare/
│   │   │   └── page.tsx        # Halaman UI Komparasi
│   │   ├── admin/
│   │   │   └── page.tsx        # Halaman Admin Panel (Protected)
│   │   ├── layout.tsx          # Global layout (Navbar, Footer)
│   │   ├── page.tsx            # Halaman UI Beranda (Katalog)
│   │   └── globals.css         # Konfigurasi Tailwind
│   │
│   ├── components/             # 2. PRESENTATION LAYER (UI Components)
│   │   ├── ui/                 # Komponen base dari shadcn/ui (Button, Input, dll)
│   │   └── tools/              # Komponen spesifik domain (misal: ToolCard.tsx)
│   │
│   ├── features/               # 3. BUSINESS LOGIC LAYER
│   │   ├── tools/
│   │   │   └── services.ts     # Fungsi query Prisma (getTools, getToolBySlug, searchTools)
│   │   ├── categories/
│   │   │   └── services.ts     # Fungsi query Prisma (getCategories, getCategoryBySlug)
│   │   └── comparisons/
│   │       └── services.ts     # Fungsi query Prisma (getComparison, createComparison)
│   │
│   ├── lib/                    # 4. INFRASTRUCTURE LAYER
│   │   ├── prisma.ts           # Inisialisasi Singleton Prisma Client
│   │   ├── auth.ts             # Konfigurasi NextAuth.js
│   │   ├── validators.ts       # Skema validasi Zod
│   │   └── utils.ts            # Fungsi utilitas global (cn untuk tailwind, dll)
│   │
│   └── types/                  # 5. SHARED TYPES
│       └── index.ts            # Definisi interface TypeScript kustom
│
├── .env                        # Environment variables (DATABASE_URL, NEXTAUTH_SECRET)
└── package.json
```

---

## 3. Database Schema (Prisma)

Skema relasional yang mendukung SEO (*slug*), fitur komparasi otomatis, pencarian, dan sorting.

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum PricingModel {
  FREE
  FREEMIUM
  PAID
  OPEN_SOURCE
}

enum Role {
  USER
  ADMIN
}

model User {
  id            String   @id @default(uuid())
  name          String?
  email         String   @unique
  password      String
  role          Role     @default(USER)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model Category {
  id          String   @id @default(uuid())
  name        String
  slug        String   @unique
  description String?  @db.Text
  tools       Tool[]   
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Tool {
  id               String       @id @default(uuid())
  name             String
  slug             String       @unique
  shortDescription String
  fullDescription  String       @db.Text
  websiteUrl       String
  githubUrl        String?
  pricingModel     PricingModel
  logoUrl          String?
  prosAndCons      Json?        // Format: {"pros": ["..."], "cons": ["..."]}
  rating           Float?       @default(0) // Skor popularitas / rating
  tags             String[]     // Tags fleksibel di luar kategori (misal: ["ci-cd", "testing"])
  lastVerifiedAt   DateTime?    // Kapan terakhir data diverifikasi masih akurat
  categories       Category[]   
  comparisonsAsA   Comparison[] @relation("ToolA")
  comparisonsAsB   Comparison[] @relation("ToolB")
  createdAt        DateTime     @default(now())
  updatedAt        DateTime     @updatedAt

  @@index([name])               // Index untuk pencarian
  @@index([pricingModel])       // Index untuk filter
}

model Comparison {
  id                String   @id @default(uuid())
  slug              String   @unique
  toolAId           String
  toolBId           String
  summaryText       String   @db.Text
  featureComparison Json?    // Format: [{"feature": "CI/CD", "toolA": "✅", "toolB": "❌"}, ...]
  verdict           String?  @db.Text // Kesimpulan singkat rekomendasi
  toolA             Tool     @relation("ToolA", fields: [toolAId], references: [id])
  toolB             Tool     @relation("ToolB", fields: [toolBId], references: [id])
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  @@unique([toolAId, toolBId]) 
}
```

---

## 4. Autentikasi & Otorisasi

Menggunakan **NextAuth.js (Auth.js v5)** dengan Credentials Provider untuk admin panel.

* **User biasa** — Akses publik ke halaman katalog, detail tool, dan komparasi.
* **Admin** — Akses CRUD (Create, Read, Update, Delete) melalui admin panel yang dilindungi middleware.

**Middleware proteksi route** (`src/middleware.ts`):
* Route `/admin/*` memerlukan role `ADMIN`.
* Route API `/api/admin/*` memerlukan role `ADMIN`.

---

## 5. API Endpoints (RESTful Route Handlers)

Memanfaatkan fungsi *service* dari lapisan logika bisnis agar tidak mengulang penulisan *query* Prisma.

### Public Endpoints

#### `GET /api/tools`
* **Lokasi File:** `src/app/api/tools/route.ts`
* **Deskripsi:** Mengambil semua data *tools* beserta relasi kategorinya.
* **Query Params:**
  * `search` — Pencarian berdasarkan nama atau deskripsi (full-text search)
  * `category` — Filter berdasarkan slug kategori
  * `pricing` — Filter berdasarkan model harga (`FREE`, `FREEMIUM`, `PAID`, `OPEN_SOURCE`)
  * `tags` — Filter berdasarkan tags (comma-separated)
  * `sort` — Urutan data (`latest`, `name`, `rating`)
  * `page` — Nomor halaman (default: `1`)
  * `limit` — Jumlah data per halaman (default: `12`)
* **Response:** `{ data: Tool[], meta: { total, page, limit, totalPages } }`

#### `GET /api/tools/[slug]`
* **Lokasi File:** `src/app/api/tools/[slug]/route.ts`
* **Deskripsi:** Mengambil detail lengkap satu spesifik *tool* berdasarkan URL *slug*, termasuk properti JSON *pros/cons* dan relasi kategorinya.
* **Response:** `{ data: Tool }` atau `404 Not Found`

#### `GET /api/categories`
* **Lokasi File:** `src/app/api/categories/route.ts`
* **Deskripsi:** Mengambil semua kategori beserta jumlah tools di masing-masing kategori.
* **Response:** `{ data: Category[] }`

#### `GET /api/compare/[slug]`
* **Lokasi File:** `src/app/api/compare/[slug]/route.ts`
* **Deskripsi:** Mengambil data komparasi berdasarkan *slug* komparasi, termasuk detail kedua tools dan tabel perbandingan fitur.
* **Response:** `{ data: Comparison }` atau `404 Not Found`

### Admin Endpoints (Protected — Role: ADMIN)

#### `POST /api/admin/tools`
* **Lokasi File:** `src/app/api/admin/tools/route.ts`
* **Deskripsi:** Membuat tool baru. Body di-validasi menggunakan skema Zod.
* **Body:** `{ name, slug, shortDescription, fullDescription, websiteUrl, ... }`

#### `PUT /api/admin/tools/[id]`
* **Lokasi File:** `src/app/api/admin/tools/[id]/route.ts`
* **Deskripsi:** Memperbarui data tool yang sudah ada berdasarkan ID.

#### `DELETE /api/admin/tools/[id]`
* **Lokasi File:** `src/app/api/admin/tools/[id]/route.ts`
* **Deskripsi:** Menghapus tool berdasarkan ID. Menghapus juga relasi komparasi terkait.

---

## 6. Strategi Caching & Performa

* **ISR (Incremental Static Regeneration):** Halaman katalog dan detail tool menggunakan `revalidate` Next.js untuk meng-cache halaman dan me-revalidate secara berkala.
* **API Response Cache:** Header `Cache-Control` pada endpoint publik untuk mengurangi beban database.
* **Database Index:** Index pada field `name`, `pricingModel`, dan `slug` untuk mempercepat query pencarian dan filter.

```typescript
// Contoh ISR pada halaman katalog
export const revalidate = 3600; // Revalidate setiap 1 jam
```

---

## 7. Error Handling & Validasi

### Validasi Input (Zod)

Semua input API di-validasi menggunakan skema Zod sebelum diproses.

```typescript
// src/lib/validators.ts
import { z } from "zod";

export const createToolSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi").max(100),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan dash"),
  shortDescription: z.string().min(1).max(200),
  fullDescription: z.string().min(1),
  websiteUrl: z.string().url("URL tidak valid"),
  githubUrl: z.string().url().optional().or(z.literal("")),
  pricingModel: z.enum(["FREE", "FREEMIUM", "PAID", "OPEN_SOURCE"]),
  logoUrl: z.string().url().optional().or(z.literal("")),
  tags: z.array(z.string()).optional().default([]),
  categoryIds: z.array(z.string().uuid()).min(1, "Minimal satu kategori"),
});

export const searchQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  pricing: z.enum(["FREE", "FREEMIUM", "PAID", "OPEN_SOURCE"]).optional(),
  tags: z.string().optional(),
  sort: z.enum(["latest", "name", "rating"]).optional().default("latest"),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(50).optional().default(12),
});
```

### Format Error Response

Semua error API mengikuti format konsisten:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Input tidak valid",
    "details": [
      { "field": "name", "message": "Nama wajib diisi" }
    ]
  }
}
```

Kode error standar:
* `VALIDATION_ERROR` — Input tidak valid (400)
* `NOT_FOUND` — Resource tidak ditemukan (404)
* `UNAUTHORIZED` — Belum login (401)
* `FORBIDDEN` — Akses ditolak (403)
* `INTERNAL_ERROR` — Kesalahan server (500)

---

## 8. Wireframe / Sitemap

Peta halaman dan alur navigasi utama pengguna.

```text
┌─────────────────────────────────────────────────────────────┐
│                        SITEMAP                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   / (Beranda)                                               │
│   ├── Hero Section + Search Bar                             │
│   ├── Kategori Populer (Grid)                               │
│   └── Tools Terbaru (Card Grid)                             │
│                                                             │
│   /tools/[slug] (Detail Tool)                               │
│   ├── Header (Logo, Nama, Kategori, Pricing Badge)          │
│   ├── Deskripsi Lengkap                                     │
│   ├── Pros & Cons (2-Column Layout)                         │
│   ├── Info (Website, GitHub, Tags)                          │
│   └── CTA: "Bandingkan dengan tool lain"                    │
│                                                             │
│   /compare (Halaman Komparasi)                              │
│   ├── Dropdown Pilih Tool A vs Tool B                       │
│   ├── Tabel Perbandingan Fitur (Side-by-Side)               │
│   ├── Ringkasan / Verdict                                   │
│   └── Pros & Cons Masing-masing                             │
│                                                             │
│   /categories/[slug] (Filter by Category)                   │
│   └── Daftar Tools dalam Kategori Tertentu                  │
│                                                             │
│   /admin (Admin Panel — Protected)                          │
│   ├── Dashboard (Statistik: Total Tools, Categories, dll)   │
│   ├── CRUD Tools                                            │
│   ├── CRUD Categories                                       │
│   └── Manage Comparisons                                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Alur Navigasi Utama (User Flow)

```text
Beranda → Browse/Search → Klik Tool Card → Detail Tool → Klik "Bandingkan" → Halaman Komparasi
                                                           ↓
                                                     Klik Kategori → Halaman Kategori → Klik Tool
```

---

## 9. SEO Strategy

Strategi SEO untuk memaksimalkan visibilitas di mesin pencari.

### Meta Tags & Open Graph

Setiap halaman harus memiliki meta tags yang unik dan deskriptif.

```typescript
// src/app/tools/[slug]/page.tsx
import { Metadata } from "next";

export async function generateMetadata({ params }): Promise<Metadata> {
  const tool = await getToolBySlug(params.slug);
  return {
    title: `${tool.name} — Review & Perbandingan | LazyDev`,
    description: tool.shortDescription,
    openGraph: {
      title: `${tool.name} — Review & Perbandingan | LazyDev`,
      description: tool.shortDescription,
      images: [tool.logoUrl || "/og-default.png"],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${tool.name} | LazyDev`,
      description: tool.shortDescription,
    },
  };
}
```

### Sitemap XML & Robots.txt

```typescript
// src/app/sitemap.ts
import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const tools = await getAllToolSlugs();
  const comparisons = await getAllComparisonSlugs();

  return [
    { url: "https://lazydev.id", lastModified: new Date(), priority: 1.0 },
    ...tools.map((slug) => ({
      url: `https://lazydev.id/tools/${slug}`,
      lastModified: new Date(),
      priority: 0.8,
    })),
    ...comparisons.map((slug) => ({
      url: `https://lazydev.id/compare/${slug}`,
      lastModified: new Date(),
      priority: 0.7,
    })),
  ];
}
```

### Structured Data (JSON-LD)

Menambahkan schema markup untuk meningkatkan *rich snippets* di Google.

```typescript
// Contoh JSON-LD untuk halaman detail tool
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: tool.name,
  description: tool.shortDescription,
  url: tool.websiteUrl,
  applicationCategory: "DeveloperApplication",
  offers: {
    "@type": "Offer",
    price: tool.pricingModel === "FREE" ? "0" : undefined,
    priceCurrency: "USD",
  },
};
```

### Checklist SEO

| Item | Implementasi |
|------|-------------|
| Title tag unik per halaman | `generateMetadata()` di setiap page |
| Meta description | `generateMetadata()` di setiap page |
| Open Graph tags | Termasuk dalam metadata |
| Sitemap XML otomatis | `src/app/sitemap.ts` |
| Robots.txt | `src/app/robots.ts` |
| Structured Data (JSON-LD) | Script tag di setiap halaman detail |
| URL slug yang clean | Prisma schema (`slug @unique`) |
| Heading hierarchy (H1-H3) | Satu `<h1>` per halaman |
| Image alt text | Semua `<img>` wajib punya `alt` |
| Internal linking | Link antar tool & kategori terkait |

---

## 10. Seed Data (Data Awal)

Daftar *tools* otomatisasi yang akan di-*seed* ke database sebagai data awal MVP.

### Kategori Awal

| Slug | Nama Kategori | Deskripsi |
|------|--------------|-----------|
| `ci-cd` | CI/CD | Continuous Integration & Continuous Delivery/Deployment |
| `iac` | Infrastructure as Code | Otomatisasi provisioning infrastruktur |
| `testing` | Testing & QA | Framework dan tools untuk testing otomatis |
| `containerization` | Containerization | Container runtime dan orkestrasi |
| `monitoring` | Monitoring & Observability | Monitoring, logging, dan alerting |
| `scripting` | Scripting & Task Runner | Otomatisasi tugas dan scripting |

### Tools Awal (Contoh 8 Tools)

| Nama | Kategori | Pricing | Deskripsi Singkat |
|------|----------|---------|-------------------|
| GitHub Actions | CI/CD | FREEMIUM | CI/CD terintegrasi langsung di GitHub |
| GitLab CI | CI/CD | FREEMIUM | Pipeline CI/CD bawaan GitLab |
| Terraform | IaC | OPEN_SOURCE | Tool IaC deklaratif dari HashiCorp |
| Ansible | IaC | OPEN_SOURCE | Otomatisasi IT agentless berbasis YAML |
| Playwright | Testing | OPEN_SOURCE | E2E testing modern untuk web apps |
| Cypress | Testing | FREEMIUM | E2E testing dengan DX terbaik |
| Docker | Containerization | FREEMIUM | Platform containerisasi paling populer |
| Kubernetes | Containerization | OPEN_SOURCE | Orkestrasi container skala produksi |

### Komparasi Awal

| Perbandingan | Slug |
|-------------|------|
| GitHub Actions vs GitLab CI | `github-actions-vs-gitlab-ci` |
| Terraform vs Ansible | `terraform-vs-ansible` |
| Playwright vs Cypress | `playwright-vs-cypress` |
| Docker vs Kubernetes | `docker-vs-kubernetes` |

---

## 11. Environment Variables

Dokumentasi lengkap semua *environment variables* yang dibutuhkan proyek.

### File `.env` (Local Development)

```env
# ============================================
# DATABASE
# ============================================
DATABASE_URL="postgresql://user:password@localhost:5432/lazydev?schema=public"

# ============================================
# AUTHENTICATION (NextAuth.js)
# ============================================
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-random-secret-key-min-32-chars"

# ============================================
# APPLICATION
# ============================================
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="LazyDev"
```

### Environment Variables di Vercel (Production)

| Variable | Deskripsi | Contoh | Wajib |
|----------|-----------|--------|-------|
| `DATABASE_URL` | Connection string PostgreSQL (Neon/Supabase) | `postgresql://...` | ✅ |
| `NEXTAUTH_URL` | URL production app | `https://lazydev.id` | ✅ |
| `NEXTAUTH_SECRET` | Secret key untuk enkripsi session | Random 32+ chars | ✅ |
| `NEXT_PUBLIC_APP_URL` | Public URL app (dipakai di frontend) | `https://lazydev.id` | ✅ |
| `NEXT_PUBLIC_APP_NAME` | Nama aplikasi | `LazyDev` | ❌ |

> **Catatan:** Generate `NEXTAUTH_SECRET` dengan command: `openssl rand -base64 32`

---

## 12. Roadmap / Future Features

Fitur-fitur yang direncanakan setelah MVP berhasil diluncurkan.

### 🏁 Phase 1 — MVP (Current)
- [x] Katalog tools dengan filter & search
- [x] Halaman detail tool (deskripsi, pros/cons)
- [x] Komparasi side-by-side
- [x] Admin panel (CRUD tools & categories)
- [x] SEO (sitemap, meta tags, JSON-LD)

### 🚀 Phase 2 — Engagement
- [ ] **User Reviews & Rating** — Login via GitHub/Google, user bisa submit review dan rating
- [ ] **Voting System** — Upvote/downvote pada tools untuk ranking komunitas
- [ ] **Bookmark / Favorites** — User bisa menyimpan tools favorit
- [ ] **Newsletter** — Email mingguan tentang tools baru yang ditambahkan
- [ ] **Dark Mode** — Toggle dark/light theme

### 🌟 Phase 3 — Growth
- [ ] **AI-Powered Recommendation** — "Berdasarkan stack Anda, kami rekomendasikan..."
- [ ] **Stack Builder** — User membangun tech stack dan mendapat saran tools
- [ ] **Community Submissions** — User bisa submit tools baru untuk di-review admin
- [ ] **Blog / Artikel** — Konten SEO berupa artikel perbandingan mendalam
- [ ] **API Publik** — REST API terbuka untuk developer lain

### 💎 Phase 4 — Monetization
- [ ] **Sponsored Listings** — Tools bisa dipromosikan di posisi teratas (dengan label "Sponsored")
- [ ] **Premium Badge** — Verifikasi resmi dari vendor tool
- [ ] **Affiliate Links** — Integrasi affiliate untuk tools berbayar

---

## 13. Deployment Guide

Langkah-langkah deploy LazyDev ke production.

### Prerequisites
* Akun [Vercel](https://vercel.com) (gratis)
* Database PostgreSQL di [Neon.tech](https://neon.tech) (gratis) atau [Supabase](https://supabase.com)
* Repository GitHub

### Langkah Deploy

#### 1. Setup Database (Neon.tech)
```bash
# 1. Buat project baru di neon.tech
# 2. Copy connection string dari dashboard
# 3. Jalankan migrasi Prisma
npx prisma migrate deploy
npx prisma db seed
```

#### 2. Setup Vercel
```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Link project
vercel link

# 4. Set environment variables
vercel env add DATABASE_URL
vercel env add NEXTAUTH_URL
vercel env add NEXTAUTH_SECRET
vercel env add NEXT_PUBLIC_APP_URL

# 5. Deploy
vercel --prod
```

#### 3. Konfigurasi Domain (Opsional)
```text
1. Buka Vercel Dashboard → Project → Settings → Domains
2. Tambahkan domain kustom (misal: lazydev.id)
3. Update DNS records sesuai instruksi Vercel
4. Update NEXTAUTH_URL dan NEXT_PUBLIC_APP_URL ke domain baru
```

### Post-Deployment Checklist

- [ ] Pastikan database terkoneksi (cek halaman tools muncul)
- [ ] Test login admin
- [ ] Verifikasi sitemap.xml (`https://lazydev.id/sitemap.xml`)
- [ ] Test SEO dengan [Google Rich Results Test](https://search.google.com/test/rich-results)
- [ ] Submit sitemap ke [Google Search Console](https://search.google.com/search-console)
- [ ] Test performa dengan [PageSpeed Insights](https://pagespeed.web.dev)