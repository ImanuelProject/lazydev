import { getCategories } from "@/features/categories/services";
import { successResponse, errorResponse } from "@/lib/api-helpers";

export async function GET() {
    try {
        const categories = await getCategories();
        return successResponse(categories);
    } catch (error) {
        console.error("GET /api/categories error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal mengambil data kategori", 500);
    }
}
