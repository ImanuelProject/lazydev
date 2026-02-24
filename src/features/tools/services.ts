import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import type { SearchQuery } from "@/lib/validators";

/**
 * Get all tools with pagination, search, filter, and sorting.
 */
export async function getTools(query: SearchQuery) {
    const { search, category, pricing, tags, sort, page, limit } = query;

    const where: Prisma.ToolWhereInput = {};

    // Search by name or description
    if (search) {
        where.OR = [
            { name: { contains: search, mode: "insensitive" } },
            { shortDescription: { contains: search, mode: "insensitive" } },
        ];
    }

    // Filter by category slug
    if (category) {
        where.categories = {
            some: { slug: category },
        };
    }

    // Filter by pricing model
    if (pricing) {
        where.pricingModel = pricing;
    }

    // Filter by tags
    if (tags) {
        const tagList = tags.split(",").map((t) => t.trim());
        where.tags = { hasSome: tagList };
    }

    // Sorting
    let orderBy: Prisma.ToolOrderByWithRelationInput = {};
    switch (sort) {
        case "name":
            orderBy = { name: "asc" };
            break;
        case "rating":
            orderBy = { rating: "desc" };
            break;
        case "latest":
        default:
            orderBy = { createdAt: "desc" };
            break;
    }

    const skip = (page - 1) * limit;

    const [tools, total] = await Promise.all([
        prisma.tool.findMany({
            where,
            orderBy,
            skip,
            take: limit,
            include: { categories: true },
        }),
        prisma.tool.count({ where }),
    ]);

    return {
        data: tools,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
}

/**
 * Get a single tool by its slug, including categories and comparisons.
 */
export async function getToolBySlug(slug: string) {
    const tool = await prisma.tool.findUnique({
        where: { slug },
        include: {
            categories: true,
            comparisonsAsA: {
                include: { toolB: true },
            },
            comparisonsAsB: {
                include: { toolA: true },
            },
        },
    });

    return tool;
}

/**
 * Create a new tool.
 */
export async function createTool(data: {
    name: string;
    slug: string;
    shortDescription: string;
    fullDescription: string;
    websiteUrl: string;
    githubUrl?: string;
    pricingModel: "FREE" | "FREEMIUM" | "PAID" | "OPEN_SOURCE";
    logoUrl?: string;
    tags?: string[];
    categoryIds: string[];
}) {
    const { categoryIds, ...toolData } = data;

    const tool = await prisma.tool.create({
        data: {
            ...toolData,
            tags: toolData.tags || [],
            categories: {
                connect: categoryIds.map((id) => ({ id })),
            },
        },
        include: { categories: true },
    });

    return tool;
}

/**
 * Update an existing tool by ID.
 */
export async function updateTool(
    id: string,
    data: Partial<{
        name: string;
        slug: string;
        shortDescription: string;
        fullDescription: string;
        websiteUrl: string;
        githubUrl: string;
        pricingModel: "FREE" | "FREEMIUM" | "PAID" | "OPEN_SOURCE";
        logoUrl: string;
        tags: string[];
        categoryIds: string[];
    }>
) {
    const { categoryIds, ...toolData } = data;

    const tool = await prisma.tool.update({
        where: { id },
        data: {
            ...toolData,
            ...(categoryIds && {
                categories: {
                    set: categoryIds.map((id) => ({ id })),
                },
            }),
        },
        include: { categories: true },
    });

    return tool;
}

/**
 * Delete a tool by ID.
 */
export async function deleteTool(id: string) {
    // Delete related comparisons first
    await prisma.comparison.deleteMany({
        where: {
            OR: [{ toolAId: id }, { toolBId: id }],
        },
    });

    const tool = await prisma.tool.delete({
        where: { id },
    });

    return tool;
}
