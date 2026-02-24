import { NextRequest } from "next/server";
import { updateTool, deleteTool } from "@/features/tools/services";
import { successResponse, errorResponse, validateRequest, requireAdmin } from "@/lib/api-helpers";
import { updateToolSchema } from "@/lib/validators";

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const authCheck = await requireAdmin();
        if (!authCheck.success) return authCheck.response;

        const { id } = await params;
        const body = await request.json();
        const validation = validateRequest(updateToolSchema, body);
        if (!validation.success) return validation.response;

        const tool = await updateTool(id, validation.data);

        return successResponse(tool);
    } catch (error) {
        console.error("PUT /api/admin/tools/[id] error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal mengupdate tool", 500);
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
        await deleteTool(id);

        return successResponse({ deleted: true });
    } catch (error) {
        console.error("DELETE /api/admin/tools/[id] error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal menghapus tool", 500);
    }
}
