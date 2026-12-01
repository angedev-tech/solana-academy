import { clearSession, requireSameOrigin } from "@/lib/auth";
import { apiErrorResponse } from "@/lib/api-errors";

export async function POST(request: Request): Promise<Response> {
  try {
    requireSameOrigin(request);
    await clearSession();
    return Response.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
