import { getAuthenticatedWallet, requireSameOrigin } from "@/lib/auth";
import { apiErrorResponse } from "@/lib/api-errors";
import {
  CommunityError,
  createAccount,
  createChallenge,
  finishChallenge,
  readCommunity,
  respondToChallenge,
} from "@/lib/community-store";

export async function GET(): Promise<Response> {
  try {
    const wallet = await getAuthenticatedWallet();
    const community = await readCommunity(wallet);
    return Response.json(
      { wallet, ...community },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    requireSameOrigin(request);
    const wallet = await getAuthenticatedWallet();
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "generic" }, { status: 400 });
    }

    const record = body as Record<string, unknown>;
    const action = record.action;

    if (action === "create-account") {
      const username = typeof record.username === "string" ? record.username : "";
      const account = await createAccount(wallet, username);
      return Response.json({ account });
    }

    if (action === "create-challenge") {
      const opponentUsername =
        typeof record.opponentUsername === "string" ? record.opponentUsername : "";
      const missionId = Number(record.missionId);
      const challenge = await createChallenge(wallet, opponentUsername, missionId);
      return Response.json({ challenge });
    }

    if (action === "accept" || action === "decline") {
      const challengeId = typeof record.challengeId === "string" ? record.challengeId : "";
      const challenge = await respondToChallenge(
        wallet,
        challengeId,
        action === "accept",
      );
      return Response.json({ challenge });
    }

    if (action === "finish") {
      const challengeId = typeof record.challengeId === "string" ? record.challengeId : "";
      const challenge = await finishChallenge(wallet, challengeId);
      return Response.json({ challenge });
    }

    throw new CommunityError("generic");
  } catch (error) {
    return apiErrorResponse(error);
  }
}
