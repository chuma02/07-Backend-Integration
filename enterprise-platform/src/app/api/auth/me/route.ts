import { NextRequest } from "next/server";
import { fail, getRequestUser, ok } from "@/lib/api";

export async function GET(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) {
    return fail("Unauthorized", 401);
  }

  return ok({ user });
}
