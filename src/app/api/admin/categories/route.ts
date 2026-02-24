import { NextRequest } from "next/server";
import { createCategory } from "@/features/categories/services";
import { successResponse, errorResponse, validateRequest, requireAdmin } from "@/lib/api-helpers";
import { createCategorySchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
    try {
        const authCheck = await requireAdmin();
        if (!authCheck.success) return authCheck.response;

        const body = await request.json();
        const validation = validateRequest(createCategorySchema, body);
        if (!validation.success) return validation.response;

        const category = await createCategory(validation.data);

        return successResponse(category);
    } catch (error) {
        console.error("POST /api/admin/categories error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal membuat kategori", 500);
    }
}
