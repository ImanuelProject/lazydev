import prisma from "@/lib/prisma";

/**
 * Get all categories with tool count.
 */
export async function getCategories() {
    const categories = await prisma.category.findMany({
        orderBy: { name: "asc" },
        include: {
            _count: {
                select: { tools: true },
            },
        },
    });

    return categories;
}

/**
 * Get a single category by slug, including its tools.
 */
export async function getCategoryBySlug(slug: string) {
    const category = await prisma.category.findUnique({
        where: { slug },
        include: {
            tools: {
                include: { categories: true },
                orderBy: { createdAt: "desc" },
            },
        },
    });

    return category;
}

/**
 * Create a new category.
 */
export async function createCategory(data: {
    name: string;
    slug: string;
    description?: string;
}) {
    const category = await prisma.category.create({
        data,
    });

    return category;
}

/**
 * Update an existing category.
 */
export async function updateCategory(
    id: string,
    data: Partial<{ name: string; slug: string; description: string }>
) {
    const category = await prisma.category.update({
        where: { id },
        data,
    });

    return category;
}

/**
 * Delete a category by ID.
 */
export async function deleteCategory(id: string) {
    const category = await prisma.category.delete({
        where: { id },
    });

    return category;
}
