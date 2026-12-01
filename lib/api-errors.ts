import { CommunityError } from "@/lib/community-store";
import { DatabaseUnavailableError } from "@/lib/database";
import { AuthenticationError } from "@/lib/wallet-auth";

export function apiErrorResponse(error: unknown): Response {
  if (error instanceof CommunityError) {
    return Response.json({ error: error.code }, { status: 400 });
  }
  if (error instanceof AuthenticationError) {
    return Response.json({ error: error.code }, { status: error.status });
  }
  if (error instanceof DatabaseUnavailableError) {
    return Response.json({ error: "database-unavailable" }, { status: 503 });
  }
  if (error instanceof SyntaxError) {
    return Response.json({ error: "generic" }, { status: 400 });
  }
  throw error;
}
