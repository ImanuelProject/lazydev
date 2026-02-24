import { NextRequest } from "next/server";
import { createComparison } from "@/features/comparisons/services";
import { successResponse, errorResponse, validateRequest, requireAdmin } from "@/lib/api-helpers";
import { createComparisonSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
    try {
        const authCheck = await requireAdmin();
        if (!authCheck.success) return authCheck.response;

        const body = await request.json();
        const validation = validateRequest(createComparisonSchema, body);
        if (!validation.success) return validation.response;

        const comparison = await createComparison(validation.data);

        return successResponse(comparison);
    } catch (error) {
        console.error("POST /api/admin/comparisons error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal membuat komparasi", 500);
    }
}
