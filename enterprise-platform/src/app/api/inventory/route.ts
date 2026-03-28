import { NextRequest } from "next/server";
import { fail, getIpAddress, ok, optionsResponse, requireAuth } from "@/lib/api";
import { mutateStore } from "@/lib/db";
import { inventorySchema } from "@/lib/schemas";

export function OPTIONS() {
  return optionsResponse();
}

export async function GET(request: NextRequest) {
  const auth = requireAuth(request, ["admin", "manager"]);
  if (auth.response) {
    return auth.response;
  }

  const { readStore } = await import("@/lib/db");
  const store = await readStore();
  return ok({ data: store.inventoryEvents.slice(0, 100) });
}

export async function POST(request: NextRequest) {
  const auth = requireAuth(request, ["admin", "manager"]);
  if (auth.response) {
    return auth.response;
  }

  const body = await request.json().catch(() => null);
  const parsed = inventorySchema.safeParse(body);
  if (!parsed.success) {
    return fail("Invalid inventory payload", 422);
  }

  const ip = getIpAddress(request);
  let found = false;
  await mutateStore((draft) => {
    draft.products = draft.products.map((product) => {
      if (product.id !== parsed.data.productId) {
        return product;
      }

      found = true;
      return {
        ...product,
        stock: Math.max(0, product.stock + parsed.data.delta),
        updatedAt: new Date().toISOString(),
      };
    });

    if (found) {
      draft.inventoryEvents.unshift({
        id: crypto.randomUUID(),
        productId: parsed.data.productId,
        delta: parsed.data.delta,
        reason: parsed.data.reason,
        actorId: auth.user?.id ?? "unknown",
        createdAt: new Date().toISOString(),
      });

      draft.auditLogs.unshift({
        id: crypto.randomUUID(),
        action: "inventory.adjust",
        resource: "inventory",
        resourceId: parsed.data.productId,
        actorId: auth.user?.id,
        ip,
        metadata: { delta: parsed.data.delta, reason: parsed.data.reason },
        createdAt: new Date().toISOString(),
      });
    }
    return draft;
  });

  if (!found) {
    return fail("Product not found", 404);
  }

  return ok({ success: true });
}
