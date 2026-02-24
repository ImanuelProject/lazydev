import { NextRequest } from "next/server";
import { getTools } from "@/features/tools/services";
import { successResponse, errorResponse, validateRequest } from "@/lib/api-helpers";
import { searchQuerySchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);

        const queryData = {
            search: searchParams.get("search") || undefined,
            category: searchParams.get("category") || undefined,
            pricing: searchParams.get("pricing") || undefined,
            tags: searchParams.get("tags") || undefined,
            sort: searchParams.get("sort") || undefined,
            page: searchParams.get("page") || undefined,
            limit: searchParams.get("limit") || undefined,
        };

        const validation = validateRequest(searchQuerySchema, queryData);
        if (!validation.success) return validation.response;

        const result = await getTools(validation.data);

        return successResponse(result.data, result.meta);
    } catch (error) {
        console.error("GET /api/tools error:", error);
        return errorResponse("INTERNAL_ERROR", "Gagal mengambil data tools", 500);
    }
}
