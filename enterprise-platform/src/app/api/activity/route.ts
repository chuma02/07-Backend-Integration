import { NextRequest } from "next/server";
import { ok, requireAuth } from "@/lib/api";
import { readStore } from "@/lib/db";

export async function GET(request: NextRequest) {
  const auth = requireAuth(request);
  if (auth.response) {
    return auth.response;
  }

  const cursor = Number(request.nextUrl.searchParams.get("cursor") ?? "0");
  const limit = Math.min(Number(request.nextUrl.searchParams.get("limit") ?? "10"), 50);

  const store = await readStore();
  const data = store.auditLogs.slice(cursor, cursor + limit);

  return ok({
    data,
    nextCursor: cursor + data.length,
    hasMore: cursor + data.length < store.auditLogs.length,
  });
}
