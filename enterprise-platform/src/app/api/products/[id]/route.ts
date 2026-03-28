import { NextRequest } from "next/server";
import { fail, getIpAddress, ok, optionsResponse, requireAuth } from "@/lib/api";
import { mutateStore, readStore } from "@/lib/db";
import { productSchema } from "@/lib/schemas";

type Params = {
  params: Promise<{ id: string }>;
};

export function OPTIONS() {
  return optionsResponse();
}

export async function GET(request: NextRequest, { params }: Params) {
  const auth = requireAuth(request);
  if (auth.response) {
    return auth.response;
  }

  const { id } = await params;
  const store = await readStore();
  const product = store.products.find((entry) => entry.id === id);
  if (!product) {
    return fail("Product not found", 404);
  }

  return ok({ data: product });
}

export async function PUT(request: NextRequest, { params }: Params) {
  const auth = requireAuth(request, ["admin", "manager"]);
  if (auth.response) {
    return auth.response;
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Invalid product payload", 422);
  }

  const ip = getIpAddress(request);
  let found = false;
  await mutateStore((draft) => {
    draft.products = draft.products.map((product) => {
      if (product.id !== id) {
        return product;
      }

      found = true;
      return {
        ...product,
        ...parsed.data,
        updatedAt: new Date().toISOString(),
      };
    });

    if (found) {
      draft.auditLogs.unshift({
        id: crypto.randomUUID(),
        action: "product.update",
        resource: "product",
        resourceId: id,
        actorId: auth.user?.id,
        ip,
        createdAt: new Date().toISOString(),
      });
    }

    return draft;
  });

  if (!found) {
    return fail("Product not found", 404);
  }

  const latest = await readStore();
  const product = latest.products.find((entry) => entry.id === id);
  return ok({ data: product });
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const auth = requireAuth(request, ["admin"]);
  if (auth.response) {
    return auth.response;
  }

  const { id } = await params;
  const ip = getIpAddress(request);
  let found = false;

  await mutateStore((draft) => {
    draft.products = draft.products.map((product) => {
      if (product.id !== id) {
        return product;
      }

      found = true;
      return {
        ...product,
        status: "archived",
        updatedAt: new Date().toISOString(),
      };
    });

    if (found) {
      draft.auditLogs.unshift({
        id: crypto.randomUUID(),
        action: "product.archive",
        resource: "product",
        resourceId: id,
        actorId: auth.user?.id,
        ip,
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
