import { createSignInChallenge, requireSameOrigin } from "@/lib/auth";
import { apiErrorResponse } from "@/lib/api-errors";
import { AuthenticationError } from "@/lib/wallet-auth";

export async function POST(request: Request): Promise<Response> {
  try {
    requireSameOrigin(request);
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new AuthenticationError("wallet-invalid", 400);
    }

    const wallet =
      "wallet" in body && typeof body.wallet === "string" ? body.wallet : "";
    const challenge = await createSignInChallenge(
      wallet,
      new URL(request.url).origin,
    );
    return Response.json(challenge, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
