import { API_URL } from "@/lib/site";
import type { TProduct, TCategory } from "@/types/common";

// Server-side data helpers for metadata, schema and the sitemap. Cached briefly so crawls stay cheap.
async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T };
    return json.data ?? null;
  } catch {
    return null;
  }
}

export const getProduct = (idOrSlug: string) => getJson<TProduct & { updatedAt?: string }>(`/products/${encodeURIComponent(idOrSlug)}`);

export async function getAllProducts(): Promise<(TProduct & { updatedAt?: string })[]> {
  const all: (TProduct & { updatedAt?: string })[] = [];
  for (let page = 1; page <= 50; page += 1) {
    const result = await getJson<{ data: (TProduct & { updatedAt?: string })[]; meta?: { totalPages?: number } }>(`/products?limit=100&page=${page}`);
    if (!result?.data?.length) break;
    all.push(...result.data);
    if (page >= (result.meta?.totalPages ?? 1)) break;
  }
  return all;
}

export async function getCategories(): Promise<(TCategory & { updatedAt?: string })[]> {
  return (await getJson<(TCategory & { updatedAt?: string })[]>("/categories")) ?? [];
}
