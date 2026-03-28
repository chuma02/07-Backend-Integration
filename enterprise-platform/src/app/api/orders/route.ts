import { NextRequest } from "next/server";
import { fail, getIpAddress, ok, optionsResponse, requireAuth } from "@/lib/api";
import { mutateStore, readStore } from "@/lib/db";
import { orderSchema } from "@/lib/schemas";

export function OPTIONS() {
  return optionsResponse();
}

export async function GET(request: NextRequest) {
  const auth = requireAuth(request);
  if (auth.response) {
    return auth.response;
  }

  const store = await readStore();
  const isOperator = auth.user?.role === "admin" || auth.user?.role === "manager";
  const data = isOperator
    ? store.orders
    : store.orders.filter((order) => order.userId === auth.user?.id);

  return ok({ data });
}

export async function POST(request: NextRequest) {
  const auth = requireAuth(request);
  if (auth.response) {
    return auth.response;
  }

  const body = await request.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Invalid order payload", 422);
  }

  const ip = getIpAddress(request);
  let responseOrder: {
    id: string;
    userId: string;
    items: { productId: string; quantity: number; unitPrice: number }[];
    total: number;
    status: "pending";
    createdAt: string;
    updatedAt: string;
  } | null = null;

  await mutateStore((draft) => {
    const orderItems = parsed.data.items.map((item) => {
      const product = draft.products.find((entry) => entry.id === item.productId);
      if (!product || product.status !== "active") {
        throw new Error(`Product ${item.productId} is unavailable`);
      }
      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      product.stock -= item.quantity;
      product.updatedAt = new Date().toISOString();

      draft.inventoryEvents.unshift({
        id: crypto.randomUUID(),
        productId: product.id,
        delta: item.quantity * -1,
        reason: "order.placed",
        actorId: auth.user?.id ?? "system",
        createdAt: new Date().toISOString(),
      });

      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: product.price,
      };
    });

    const total = orderItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );

    responseOrder = {
      id: crypto.randomUUID(),
      userId: auth.user?.id ?? "unknown",
      items: orderItems,
      total,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    draft.orders.unshift(responseOrder);
    draft.auditLogs.unshift({
      id: crypto.randomUUID(),
      action: "order.create",
      resource: "order",
      resourceId: responseOrder.id,
      actorId: auth.user?.id,
      ip,
      metadata: { total },
      createdAt: new Date().toISOString(),
    });
    return draft;
  }).catch((error: Error) => {
    throw error;
  });

  return ok({ data: responseOrder }, 201);
}
