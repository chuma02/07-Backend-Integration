import { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api";
import { mutateStore } from "@/lib/db";

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET ?? "dev-webhook-secret";

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-webhook-secret");
  if (secret !== WEBHOOK_SECRET) {
    return fail("Invalid webhook secret", 401);
  }

  const body = (await request.json().catch(() => null)) as
    | { orderId?: string; status?: "pending" | "paid" | "shipped" | "cancelled" }
    | null;

  if (!body?.orderId || !body.status) {
    return fail("Invalid webhook payload", 422);
  }

  const nextStatus = body.status;
  const targetOrderId = body.orderId;

  let updated = false;
  await mutateStore((draft) => {
    draft.orders = draft.orders.map((order) => {
      if (order.id !== targetOrderId) {
        return order;
      }

      updated = true;
      return {
        ...order,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      };
    });

    if (updated) {
      draft.auditLogs.unshift({
        id: crypto.randomUUID(),
        action: "webhook.order-status",
        resource: "order",
        resourceId: targetOrderId,
        metadata: { status: nextStatus },
        createdAt: new Date().toISOString(),
      });
    }

    return draft;
  });

  if (!updated) {
    return fail("Order not found", 404);
  }

  return ok({ success: true });
}
