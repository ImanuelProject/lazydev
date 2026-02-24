import { NextRequest } from "next/server";
import { updateCategory, deleteCategory } from "@/features/categories/services";
import { successResponse, errorResponse, validateRequest, requireAdmin } from "@/lib/api-helpers";
import { createCategorySchema } from "@/lib/validators";

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const authCheck = await requireAdmin();
        if (!authCheck.success) return authCheck.response;

        const { id } = await params;
        const body = await request.json();
        const validation = validateRequest(createCategorySchema.partial(), body);
        if (!validation.success) return validation.response;

        const category = await updateCategory(id, validation.data);

        return successResponse(category);
    } catch (error) {
        console.error("PUT /api/admin/categories/[id] error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal mengupdate kategori", 500);
    }
}

export async function DELETE(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const authCheck = await requireAdmin();
        if (!authCheck.success) return authCheck.response;

        const { id } = await params;
        await deleteCategory(id);

        return successResponse({ deleted: true });
    } catch (error) {
        console.error("DELETE /api/admin/categories/[id] error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal menghapus kategori", 500);
    }
}
