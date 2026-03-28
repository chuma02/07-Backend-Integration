"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import ProductForm from "@/components/ProductForm";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/lib/contexts/AuthContext";
import { fetcher } from "@/lib/fetcher";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: string;
};

type ProductsResponse = {
  data: Product[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

type ReportsResponse = {
  data: {
    users: number;
    orders: number;
    totalRevenue: number;
    activeProducts: number;
    lowStockCount: number;
  };
};

type ActivityResponse = {
  data: {
    id: string;
    action: string;
    resource: string;
    createdAt: string;
  }[];
  nextCursor: number;
  hasMore: boolean;
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [query, setQuery] = useState("");
  const [activityCursor, setActivityCursor] = useState(0);

  const productsPath = useMemo(
    () => `/api/products?page=1&pageSize=8&query=${encodeURIComponent(query)}`,
    [query],
  );

  const { data: productsData, isLoading: productsLoading, mutate: mutateProducts } = useSWR<ProductsResponse>(
    productsPath,
    fetcher,
    { refreshInterval: 8_000 },
  );

  const { data: reportsData } = useSWR<ReportsResponse>(
    user?.role === "customer" ? null : "/api/reports",
    fetcher,
    { refreshInterval: 10_000 },
  );

  const { data: activityData, isLoading: activityLoading } = useSWR<ActivityResponse>(
    `/api/activity?cursor=${activityCursor}&limit=8`,
    fetcher,
  );

  async function archiveProduct(id: string) {
    await fetch(`/api/products/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    await mutateProducts();
  }

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-6xl space-y-6 p-6">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
          <div>
            <h1 className="text-xl font-semibold">E-commerce Enterprise Dashboard</h1>
            <p className="text-sm text-slate-600">
              Signed in as {user?.name} ({user?.role})
            </p>
          </div>
          <button onClick={() => void logout()} className="rounded border border-slate-300 px-3 py-2 text-sm">
            Logout
          </button>
        </header>

        <section className="grid gap-3 md:grid-cols-4">
          <article className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Products</p>
            <p className="text-2xl font-semibold">{productsData?.pagination.total ?? "-"}</p>
          </article>
          <article className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Orders</p>
            <p className="text-2xl font-semibold">{reportsData?.data.orders ?? "-"}</p>
          </article>
          <article className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Revenue</p>
            <p className="text-2xl font-semibold">${reportsData?.data.totalRevenue ?? 0}</p>
          </article>
          <article className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Low Stock Alerts</p>
            <p className="text-2xl font-semibold">{reportsData?.data.lowStockCount ?? "-"}</p>
          </article>
        </section>

        <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <article className="space-y-3 rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">Product Catalog</h2>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products"
                className="rounded border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>

            {productsLoading ? (
              <p className="text-sm text-slate-600">Loading catalog...</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2">Name</th>
                      <th className="py-2">Category</th>
                      <th className="py-2">Price</th>
                      <th className="py-2">Stock</th>
                      <th className="py-2">Status</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productsData?.data.map((product) => (
                      <tr key={product.id} className="border-b border-slate-100">
                        <td className="py-2">{product.name}</td>
                        <td className="py-2">{product.category}</td>
                        <td className="py-2">${product.price}</td>
                        <td className="py-2">{product.stock}</td>
                        <td className="py-2">{product.status}</td>
                        <td className="py-2">
                          {user?.role === "admin" ? (
                            <button
                              onClick={() => void archiveProduct(product.id)}
                              className="text-xs text-red-700 underline"
                            >
                              Archive
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>

          <ProductForm />
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Activity History</h2>
            <button
              onClick={() => setActivityCursor((prev) => prev + 8)}
              className="rounded border border-slate-300 px-2 py-1 text-xs"
            >
              Load More
            </button>
          </div>
          {activityLoading ? <p className="text-sm text-slate-600">Loading activity...</p> : null}
          <ul className="space-y-2 text-sm">
            {activityData?.data.map((event) => (
              <li key={event.id} className="rounded border border-slate-100 p-2">
                <span className="font-medium">{event.action}</span> on {event.resource} · {new Date(event.createdAt).toLocaleString()}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </ProtectedRoute>
  );
}
