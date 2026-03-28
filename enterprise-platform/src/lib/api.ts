import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE, verifyToken } from "@/lib/jwt";
import { AuthUser, Role } from "@/lib/types";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Webhook-Secret",
};

export function withCors(response: NextResponse) {
  Object.entries(corsHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  return response;
}

export function optionsResponse() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export function ok<T>(data: T, status = 200) {
  return withCors(NextResponse.json(data, { status }));
}

export function fail(message: string, status = 400) {
  return withCors(NextResponse.json({ error: message }, { status }));
}

export function getIpAddress(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

export function getRequestUser(request: NextRequest): AuthUser | null {
  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!token) {
    return null;
  }

  const payload = verifyToken(token);
  if (!payload || payload.type !== "access") {
    return null;
  }

  return {
    id: payload.sub,
    email: payload.email,
    name: payload.name,
    role: payload.role,
  };
}

export function requireAuth(
  request: NextRequest,
  roles: Role[] = [],
): { user?: AuthUser; response?: NextResponse } {
  const user = getRequestUser(request);
  if (!user) {
    return { response: fail("Unauthorized", 401) };
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    return { response: fail("Forbidden", 403) };
  }

  return { user };
}

export async function getServerActionUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE)?.value;
  if (!token) {
    return null;
  }

  const payload = verifyToken(token);
  if (!payload || payload.type !== "access") {
    return null;
  }

  return {
    id: payload.sub,
    email: payload.email,
    name: payload.name,
    role: payload.role,
  };
}
