import { NextRequest } from "next/server";
import { ok, requireAuth } from "@/lib/api";
import { readStore } from "@/lib/db";

export async function GET(request: NextRequest) {
  const auth = requireAuth(request, ["admin", "manager"]);
  if (auth.response) {
    return auth.response;
  }

  const store = await readStore();

  const totalRevenue = store.orders.reduce((sum, order) => sum + order.total, 0);
  const activeProducts = store.products.filter((product) => product.status === "active").length;
  const lowStockCount = store.products.filter((product) => product.stock <= 10).length;

  return ok({
    data: {
      users: store.users.length,
      orders: store.orders.length,
      totalRevenue,
      activeProducts,
      lowStockCount,
      lastAuditEvents: store.auditLogs.slice(0, 5),
    },
  });
}
