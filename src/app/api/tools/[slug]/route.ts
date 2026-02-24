import { getToolBySlug } from "@/features/tools/services";
import { successResponse, errorResponse } from "@/lib/api-helpers";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const { slug } = await params;
        const tool = await getToolBySlug(slug);

        if (!tool) {
            return errorResponse("NOT_FOUND", "Tool tidak ditemukan", 404);
        }

        return successResponse(tool);
    } catch (error) {
        console.error("GET /api/tools/[slug] error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal mengambil data tool", 500);
    }
}
