import { NextRequest } from "next/server";
import { fail, getIpAddress, ok, optionsResponse, requireAuth } from "@/lib/api";
import { mutateStore, readStore } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { productSchema } from "@/lib/schemas";

export function OPTIONS() {
  return optionsResponse();
}

export async function GET(request: NextRequest) {
  const auth = requireAuth(request);
  if (auth.response) {
    return auth.response;
  }

  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("query")?.toLowerCase() ?? "";
  const category = searchParams.get("category")?.toLowerCase() ?? "";
  const status = searchParams.get("status")?.toLowerCase() ?? "";
  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = Math.min(Number(searchParams.get("pageSize") ?? "10"), 100);

  const store = await readStore();
  const filtered = store.products.filter((product) => {
    const matchesQuery =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);
    const matchesCategory = !category || product.category.toLowerCase() === category;
    const matchesStatus = !status || product.status.toLowerCase() === status;
    return matchesQuery && matchesCategory && matchesStatus;
  });

  const start = (page - 1) * pageSize;
  const data = filtered.slice(start, start + pageSize);

  return ok({
    data,
    pagination: {
      page,
      pageSize,
      total: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
    },
  });
}

export async function POST(request: NextRequest) {
  const auth = requireAuth(request, ["admin", "manager"]);
  if (auth.response) {
    return auth.response;
  }

  const ip = getIpAddress(request);
  if (!checkRateLimit(`products:create:${ip}`, 20, 60_000)) {
    return fail("Rate limit exceeded", 429);
  }

  const body = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Invalid product payload", 422);
  }

  const createdAt = new Date().toISOString();
  const product = {
    id: crypto.randomUUID(),
    ...parsed.data,
    createdAt,
    updatedAt: createdAt,
  };

  await mutateStore((draft) => {
    draft.products.unshift(product);
    draft.auditLogs.unshift({
      id: crypto.randomUUID(),
      action: "product.create",
      resource: "product",
      resourceId: product.id,
      actorId: auth.user?.id,
      ip,
      metadata: { name: product.name },
      createdAt: new Date().toISOString(),
    });
    return draft;
  });

  return ok({ data: product }, 201);
}
