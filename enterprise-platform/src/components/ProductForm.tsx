"use client";

import { useActionState } from "react";
import {
  createProductAction,
  initialProductFormState,
} from "@/app/actions/products";

export default function ProductForm() {
  const [state, formAction, isPending] = useActionState(
    createProductAction,
    initialProductFormState,
  );

  return (
    <form action={formAction} className="grid gap-3 rounded-xl border border-slate-200 p-4">
      <h3 className="text-sm font-semibold text-slate-900">Add Product (Server Action)</h3>
      <input name="name" required minLength={2} placeholder="Name" className="rounded border border-slate-300 px-3 py-2 text-sm" />
      <input
        name="description"
        required
        minLength={5}
        placeholder="Description"
        className="rounded border border-slate-300 px-3 py-2 text-sm"
      />
      <div className="grid grid-cols-2 gap-2">
        <input name="category" required placeholder="Category" className="rounded border border-slate-300 px-3 py-2 text-sm" />
        <input name="price" type="number" required min="1" step="0.01" placeholder="Price" className="rounded border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input name="stock" type="number" required min="0" placeholder="Stock" className="rounded border border-slate-300 px-3 py-2 text-sm" />
        <select name="status" defaultValue="active" className="rounded border border-slate-300 px-3 py-2 text-sm">
          <option value="active">active</option>
          <option value="inactive">inactive</option>
          <option value="archived">archived</option>
        </select>
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="rounded bg-slate-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {isPending ? "Saving..." : "Create Product"}
      </button>
      {state.message ? (
        <p className={state.success ? "text-xs text-green-700" : "text-xs text-red-700"}>{state.message}</p>
      ) : null}
    </form>
  );
}
