import { getComparisons } from "@/features/comparisons/services";
import { successResponse, errorResponse } from "@/lib/api-helpers";

export async function GET() {
    try {
        const comparisons = await getComparisons();
        return successResponse(comparisons);
    } catch (error) {
        console.error("GET /api/comparisons error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal mengambil data komparasi", 500);
    }
}
