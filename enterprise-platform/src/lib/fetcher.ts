export async function fetcher<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    credentials: "include",
  });

  if (response.status === 401) {
    const refresh = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    });

    if (refresh.ok) {
      const retried = await fetch(url, { credentials: "include" });
      if (!retried.ok) {
        throw new Error("Request failed");
      }
      return (await retried.json()) as T;
    }
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Request failed");
  }

  return (await response.json()) as T;
}
