import { NextRequest } from "next/server";
import { createTool } from "@/features/tools/services";
import { successResponse, errorResponse, validateRequest, requireAdmin } from "@/lib/api-helpers";
import { createToolSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
    try {
        // Check admin access
        const authCheck = await requireAdmin();
        if (!authCheck.success) return authCheck.response;

        // Parse and validate body
        const body = await request.json();
        const validation = validateRequest(createToolSchema, body);
        if (!validation.success) return validation.response;

        // Create tool
        const tool = await createTool(validation.data);

        return successResponse(tool);
    } catch (error) {
        console.error("POST /api/admin/tools error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal membuat tool", 500);
    }
}
