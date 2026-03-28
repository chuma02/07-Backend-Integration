import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { fail, getIpAddress, optionsResponse } from "@/lib/api";
import { mutateStore, readStore } from "@/lib/db";
import { setAuthCookies, signAccessToken, signRefreshToken } from "@/lib/jwt";
import { checkRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/schemas";
import { AuthUser } from "@/lib/types";

export function OPTIONS() {
  return optionsResponse();
}

export async function POST(request: NextRequest) {
  const ip = getIpAddress(request);
  if (!checkRateLimit(`auth:login:${ip}`, 12, 60_000)) {
    return fail("Too many login attempts", 429);
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return fail("Invalid login payload", 422);
  }

  const store = await readStore();
  const user = store.users.find((entry) => entry.email === parsed.data.email);

  if (!user || !bcrypt.compareSync(parsed.data.password, user.passwordHash)) {
    return fail("Invalid credentials", 401);
  }

  const authUser: AuthUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  await mutateStore((draft) => {
    draft.auditLogs.unshift({
      id: crypto.randomUUID(),
      action: "auth.login",
      resource: "user",
      resourceId: user.id,
      actorId: user.id,
      ip,
      createdAt: new Date().toISOString(),
    });
    return draft;
  });

  const accessToken = signAccessToken(authUser);
  const refreshToken = signRefreshToken(authUser);
  const response = NextResponse.json({ user: authUser }, { status: 200 });
  setAuthCookies(response, accessToken, refreshToken);
  return response;
}
