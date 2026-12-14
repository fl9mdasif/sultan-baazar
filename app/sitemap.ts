import type { MetadataRoute } from "next";
import { getAllProducts, getCategories } from "@/lib/seoApi";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);
  const page = (path: string, changeFrequency: "daily" | "weekly" | "monthly" | "yearly", priority: number, lastModified?: string) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
    ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
  });

  return [
    page("", "daily", 1),
    page("/shop", "daily", 0.9),
    ...categories.filter((c) => c.isActive !== false).map((c) => page(`/shop?category=${encodeURIComponent(c.name)}`, "weekly", 0.7, c.updatedAt)),
    ...products.map((p) => page(`/shop/${p.slug || p._id}`, "weekly", 0.8, p.updatedAt)),
    page("/about", "monthly", 0.5),
    page("/contact", "monthly", 0.5),
    page("/faq", "monthly", 0.4),
    page("/privacy-policy", "yearly", 0.2),
    page("/return-policy", "yearly", 0.2),
  ];
}
