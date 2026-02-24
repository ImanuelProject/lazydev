import type { Tool, Category, Comparison, PricingModel } from "@prisma/client";

// ============================================
// JSON Field Types
// ============================================

export type ProsAndCons = {
    pros?: string[];
    cons?: string[];
};

export type FeatureRow = {
    feature: string;
    toolA: string;
    toolB: string;
};

// ============================================
// Extended Types (with relations)
// ============================================

export type ToolWithCategories = Tool & {
    categories: Category[];
};

export type ToolWithAll = Tool & {
    categories: Category[];
    comparisonsAsA: (Comparison & { toolB: Pick<Tool, "id" | "name" | "slug"> })[];
    comparisonsAsB: (Comparison & { toolA: Pick<Tool, "id" | "name" | "slug"> })[];
};

export type CategoryWithTools = Category & {
    tools: ToolWithCategories[];
};

export type CategoryWithCount = Category & {
    _count: { tools: number };
};

export type ComparisonWithTools = Comparison & {
    toolA: ToolWithCategories;
    toolB: ToolWithCategories;
};

// ============================================
// Component Props Types
// ============================================

export type ToolCardData = Pick<
    Tool,
    "id" | "name" | "slug" | "shortDescription" | "pricingModel"
> & {
    categories: Pick<Category, "id" | "name" | "slug">[];
};

// ============================================
// API Response Types
// ============================================

export type PaginationMeta = {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

export type PaginatedResponse<T> = {
    data: T[];
    meta: PaginationMeta;
};

export type ApiResponse<T> = {
    data: T;
};

export type ApiError = {
    error: {
        code: "VALIDATION_ERROR" | "NOT_FOUND" | "UNAUTHORIZED" | "FORBIDDEN" | "INTERNAL_ERROR";
        message: string;
        details?: { field: string; message: string }[];
    };
};

// ============================================
// Re-exports from Prisma
// ============================================

export type { Tool, Category, Comparison, PricingModel };
