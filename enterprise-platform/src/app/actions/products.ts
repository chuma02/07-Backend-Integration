"use server";

import { revalidatePath } from "next/cache";
import { getServerActionUser } from "@/lib/api";
import { mutateStore } from "@/lib/db";
import { productSchema } from "@/lib/schemas";

export type ProductFormState = {
  success: boolean;
  message: string;
};

export const initialProductFormState: ProductFormState = {
  success: false,
  message: "",
};

export async function createProductAction(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const user = await getServerActionUser();
  if (!user || (user.role !== "admin" && user.role !== "manager")) {
    return {
      success: false,
      message: "Unauthorized operation",
    };
  }

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    category: formData.get("category"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    status: formData.get("status") ?? "active",
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Check input values.",
    };
  }

  const createdAt = new Date().toISOString();
  await mutateStore((draft) => {
    const product = {
      id: crypto.randomUUID(),
      ...parsed.data,
      createdAt,
      updatedAt: createdAt,
    };

    draft.products.unshift(product);
    draft.auditLogs.unshift({
      id: crypto.randomUUID(),
      action: "product.create.server-action",
      resource: "product",
      resourceId: product.id,
      actorId: user.id,
      metadata: { name: product.name },
      createdAt,
    });
    return draft;
  });

  revalidatePath("/dashboard");
  return {
    success: true,
    message: "Product created successfully",
  };
}
