import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { fail, getIpAddress, optionsResponse } from "@/lib/api";
import { mutateStore, readStore } from "@/lib/db";
import { setAuthCookies, signAccessToken, signRefreshToken } from "@/lib/jwt";
import { checkRateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/schemas";
import { AuthUser } from "@/lib/types";

export function OPTIONS() {
  return optionsResponse();
}

export async function POST(request: NextRequest) {
  const ip = getIpAddress(request);
  if (!checkRateLimit(`auth:register:${ip}`, 8, 60_000)) {
    return fail("Too many registration attempts", 429);
  }

  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return fail("Invalid registration payload", 422);
  }

  const store = await readStore();
  const exists = store.users.some((user) => user.email === parsed.data.email);
  if (exists) {
    return fail("Email already in use", 409);
  }

  const newUser: AuthUser = {
    id: crypto.randomUUID(),
    name: parsed.data.name,
    email: parsed.data.email,
    role: "customer",
  };

  await mutateStore((draft) => {
    draft.users.push({
      ...newUser,
      passwordHash: bcrypt.hashSync(parsed.data.password, 10),
      createdAt: new Date().toISOString(),
    });

    draft.auditLogs.unshift({
      id: crypto.randomUUID(),
      action: "auth.register",
      resource: "user",
      resourceId: newUser.id,
      actorId: newUser.id,
      ip,
      createdAt: new Date().toISOString(),
    });

    return draft;
  });

  const accessToken = signAccessToken(newUser);
  const refreshToken = signRefreshToken(newUser);
  const response = NextResponse.json({ user: newUser }, { status: 201 });
  setAuthCookies(response, accessToken, refreshToken);
  return response;
}
