import { z } from "zod";

// ============================================
// Tool Validators
// ============================================

export const createToolSchema = z.object({
    name: z.string().min(1, "Nama wajib diisi").max(100),
    slug: z
        .string()
        .min(1)
        .max(100)
        .regex(
            /^[a-z0-9-]+$/,
            "Slug hanya boleh huruf kecil, angka, dan dash"
        ),
    shortDescription: z.string().min(1).max(200),
    fullDescription: z.string().min(1),
    websiteUrl: z.string().url("URL tidak valid"),
    githubUrl: z.string().url().optional().or(z.literal("")),
    pricingModel: z.enum(["FREE", "FREEMIUM", "PAID", "OPEN_SOURCE"]),
    logoUrl: z.string().url().optional().or(z.literal("")),
    tags: z.array(z.string()).optional().default([]),
    categoryIds: z.array(z.string().uuid()).min(1, "Minimal satu kategori"),
});

export const updateToolSchema = createToolSchema.partial();

// ============================================
// Search / Query Validators
// ============================================

export const searchQuerySchema = z.object({
    search: z.string().optional(),
    category: z.string().optional(),
    pricing: z.enum(["FREE", "FREEMIUM", "PAID", "OPEN_SOURCE"]).optional(),
    tags: z.string().optional(),
    sort: z.enum(["latest", "name", "rating"]).optional().default("latest"),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(50).optional().default(12),
});

// ============================================
// Category Validators
// ============================================

export const createCategorySchema = z.object({
    name: z.string().min(1, "Nama kategori wajib diisi").max(50),
    slug: z
        .string()
        .min(1)
        .max(50)
        .regex(
            /^[a-z0-9-]+$/,
            "Slug hanya boleh huruf kecil, angka, dan dash"
        ),
    description: z.string().max(500).optional(),
});

// ============================================
// Comparison Validators
// ============================================

export const createComparisonSchema = z.object({
    slug: z
        .string()
        .min(1)
        .max(200)
        .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan dash"),
    toolAId: z.string().uuid("Tool A ID harus UUID valid"),
    toolBId: z.string().uuid("Tool B ID harus UUID valid"),
    summaryText: z.string().min(1, "Ringkasan perbandingan wajib diisi"),
    featureComparison: z
        .array(
            z.object({
                feature: z.string(),
                toolA: z.string(),
                toolB: z.string(),
            })
        )
        .optional(),
    verdict: z.string().optional(),
});

// ============================================
// Auth Validators
// ============================================

export const loginSchema = z.object({
    email: z.string().email("Email tidak valid"),
    password: z.string().min(6, "Password minimal 6 karakter"),
});

// ============================================
// Type Exports (inferred from Zod schemas)
// ============================================

export type CreateToolInput = z.infer<typeof createToolSchema>;
export type UpdateToolInput = z.infer<typeof updateToolSchema>;
export type SearchQuery = z.infer<typeof searchQuerySchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type CreateComparisonInput = z.infer<typeof createComparisonSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

