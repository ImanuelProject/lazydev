import { NextRequest } from "next/server";
import { deleteComparison } from "@/features/comparisons/services";
import { successResponse, errorResponse, validateRequest, requireAdmin } from "@/lib/api-helpers";
import { createComparisonSchema } from "@/lib/validators";
import prisma from "@/lib/prisma";

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const authCheck = await requireAdmin();
        if (!authCheck.success) return authCheck.response;

        const { id } = await params;
        const body = await request.json();
        const validation = validateRequest(createComparisonSchema.partial(), body);
        if (!validation.success) return validation.response;

        const { toolAId, toolBId, ...rest } = validation.data;

        const comparison = await prisma.comparison.update({
            where: { id },
            data: {
                ...rest,
                ...(toolAId && { toolAId }),
                ...(toolBId && { toolBId }),
            },
            include: {
                toolA: true,
                toolB: true,
            },
        });

        return successResponse(comparison);
    } catch (error) {
        console.error("PUT /api/admin/comparisons/[id] error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal mengupdate komparasi", 500);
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
        await deleteComparison(id);

        return successResponse({ deleted: true });
    } catch (error) {
        console.error("DELETE /api/admin/comparisons/[id] error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal menghapus komparasi", 500);
    }
}
