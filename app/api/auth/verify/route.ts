import { setSessionCookie, verifySignIn, requireSameOrigin } from "@/lib/auth";
import { apiErrorResponse } from "@/lib/api-errors";
import { AuthenticationError } from "@/lib/wallet-auth";

export async function POST(request: Request): Promise<Response> {
  try {
    requireSameOrigin(request);
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new AuthenticationError("signature-invalid", 400);
    }

    const record = body as Record<string, unknown>;
    const challengeId =
      typeof record.challengeId === "string" ? record.challengeId : "";
    const wallet = typeof record.wallet === "string" ? record.wallet : "";
    const message = typeof record.message === "string" ? record.message : "";
    const signature = typeof record.signature === "string" ? record.signature : "";
    if (!challengeId || !message || !signature) {
      throw new AuthenticationError("signature-invalid", 400);
    }

    const sessionToken = await verifySignIn(
      challengeId,
      wallet,
      message,
      signature,
    );
    await setSessionCookie(sessionToken);
    return Response.json(
      { wallet },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiErrorResponse(error);
  }
}
