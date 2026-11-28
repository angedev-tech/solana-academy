import {
  CommunityError,
  createAccount,
  createChallenge,
  finishChallenge,
  readCommunity,
  respondToChallenge,
} from "@/lib/community-store";

export const dynamic = "force-dynamic";

function errorResponse(error: unknown): Response {
  if (error instanceof CommunityError) {
    return Response.json({ error: error.code }, { status: 400 });
  }
  if (error instanceof SyntaxError) {
    return Response.json({ error: "generic" }, { status: 400 });
  }
  throw error;
}

export async function GET(request: Request): Promise<Response> {
  const wallet = new URL(request.url).searchParams.get("wallet");
  const community = await readCommunity(wallet);
  return Response.json(community);
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return Response.json({ error: "generic" }, { status: 400 });
    }

    const record = body as Record<string, unknown>;
    const wallet = typeof record.wallet === "string" ? record.wallet : "";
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

    return Response.json({ error: "generic" }, { status: 400 });
  } catch (error) {
    return errorResponse(error);
  }
}
