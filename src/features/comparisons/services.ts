import prisma from "@/lib/prisma";

/**
 * Get all comparisons with tool details.
 */
export async function getComparisons() {
    const comparisons = await prisma.comparison.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            toolA: { include: { categories: true } },
            toolB: { include: { categories: true } },
        },
    });

    return comparisons;
}

/**
 * Get a single comparison by slug, including full tool details.
 */
export async function getComparisonBySlug(slug: string) {
    const comparison = await prisma.comparison.findUnique({
        where: { slug },
        include: {
            toolA: { include: { categories: true } },
            toolB: { include: { categories: true } },
        },
    });

    return comparison;
}

/**
 * Create a new comparison between two tools.
 */
export async function createComparison(data: {
    slug: string;
    toolAId: string;
    toolBId: string;
    summaryText: string;
    featureComparison?: { feature: string; toolA: string; toolB: string }[];
    verdict?: string;
}) {
    const comparison = await prisma.comparison.create({
        data: {
            slug: data.slug,
            toolAId: data.toolAId,
            toolBId: data.toolBId,
            summaryText: data.summaryText,
            featureComparison: data.featureComparison || undefined,
            verdict: data.verdict,
        },
        include: {
            toolA: { include: { categories: true } },
            toolB: { include: { categories: true } },
        },
    });

    return comparison;
}

/**
 * Delete a comparison by ID.
 */
export async function deleteComparison(id: string) {
    const comparison = await prisma.comparison.delete({
        where: { id },
    });

    return comparison;
}

/**
 * Get all comparison slugs (for sitemap generation).
 */
export async function getAllComparisonSlugs() {
    const comparisons = await prisma.comparison.findMany({
        select: { slug: true },
    });

    return comparisons.map((c: { slug: string }) => c.slug);
}
