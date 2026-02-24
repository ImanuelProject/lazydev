import { NextResponse } from "next/server";
import { ZodSchema, ZodError } from "zod";
import { auth } from "@/lib/auth";

// ============================================
// Response Helpers
// ============================================

type ErrorCode =
    | "VALIDATION_ERROR"
    | "NOT_FOUND"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "INTERNAL_ERROR";

interface ErrorDetail {
    field: string;
    message: string;
}

export function successResponse<T>(data: T, meta?: Record<string, unknown>) {
    return NextResponse.json({ data, ...(meta && { meta }) });
}

export function errorResponse(
    code: ErrorCode,
    message: string,
    status: number,
    details?: ErrorDetail[]
) {
    return NextResponse.json(
        { error: { code, message, ...(details && { details }) } },
        { status }
    );
}

// ============================================
// Validation Helper
// ============================================

export function validateRequest<T>(schema: ZodSchema<T>, data: unknown): {
    success: true;
    data: T;
} | {
    success: false;
    response: NextResponse;
} {
    try {
        const parsed = schema.parse(data);
        return { success: true, data: parsed };
    } catch (err) {
        if (err instanceof ZodError) {
            const details = err.issues.map((e) => ({
                field: String(e.path.join(".")),
                message: e.message,
            }));
            return {
                success: false,
                response: errorResponse("VALIDATION_ERROR", "Input tidak valid", 400, details),
            };
        }
        return {
            success: false,
            response: errorResponse("INTERNAL_ERROR", "Kesalahan server", 500),
        };
    }
}

// ============================================
// Auth Helper
// ============================================

export async function requireAdmin(): Promise<{
    success: true;
    userId: string;
} | {
    success: false;
    response: NextResponse;
}> {
    const session = await auth();

    if (!session?.user) {
        return {
            success: false,
            response: errorResponse("UNAUTHORIZED", "Login diperlukan", 401),
        };
    }

    const role = (session.user as { role: string }).role;
    if (role !== "ADMIN") {
        return {
            success: false,
            response: errorResponse("FORBIDDEN", "Akses ditolak", 403),
        };
    }

    return { success: true, userId: session.user.id! };
}
