import { NextRequest, NextResponse } from "next/server";
import { fail } from "@/lib/api";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
  verifyToken,
} from "@/lib/jwt";

export async function POST(request: NextRequest) {
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) {
    return fail("Missing refresh token", 401);
  }

  const payload = verifyToken(refreshToken);
  if (!payload || payload.type !== "refresh") {
    return fail("Invalid refresh token", 401);
  }

  const user = {
    id: payload.sub,
    email: payload.email,
    name: payload.name,
    role: payload.role,
  };

  const nextAccess = signAccessToken(user);
  const nextRefresh = signRefreshToken(user);
  const response = NextResponse.json({ user }, { status: 200 });
  setAuthCookies(response, nextAccess, nextRefresh);
  response.cookies.set(ACCESS_COOKIE, nextAccess);
  return response;
}
