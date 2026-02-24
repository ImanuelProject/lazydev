import { getComparisonBySlug } from "@/features/comparisons/services";
import { successResponse, errorResponse } from "@/lib/api-helpers";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const { slug } = await params;
        const comparison = await getComparisonBySlug(slug);

        if (!comparison) {
            return errorResponse("NOT_FOUND", "Komparasi tidak ditemukan", 404);
        }

        return successResponse(comparison);
    } catch (error) {
        console.error("GET /api/compare/[slug] error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal mengambil data komparasi", 500);
    }
}
