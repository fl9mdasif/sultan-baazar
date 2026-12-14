import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import ProductDetailClient from "@/components/product/ProductDetailClient";
import { getProduct } from "@/lib/seoApi";
import { SITE, SITE_URL } from "@/lib/site";
import type { TProduct, TVariant } from "@/types/common";

type Props = { params: Promise<{ id: string }> };

const isObjectId = (value: string) => /^[a-f\d]{24}$/i.test(value);
const clip = (text: string, max: number) => {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
};
const unitPrice = (v: TVariant) => v.discountPrice ?? v.price;
const productPath = (p: TProduct) => `/shop/${p.slug || p._id}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "পণ্য পাওয়া যায়নি", robots: { index: false, follow: false } };

  const lowest = Math.min(...product.variants.map(unitPrice));
  const description = clip(
    `${product.description || `${product.name} — ${SITE.name}`} মূল্য ৳${lowest} থেকে। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।`,
    158,
  );
  const url = `${SITE_URL}${productPath(product)}`;
  const images = [product.thumbnail, ...(product.gallery ?? [])].filter(Boolean).slice(0, 4);

  return {
    title: { absolute: `${product.name} | ${SITE.name}` },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: SITE.name,
      locale: "bn_BD",
      title: `${product.name} | ${SITE.name}`,
      description,
      images: images.map((src) => ({ url: src, alt: product.name })),
    },
    twitter: { card: "summary_large_image", title: product.name, description, images },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  // One URL per product: old id-based links redirect to the slug URL.
  if (isObjectId(id) && product.slug && product.slug !== id) permanentRedirect(`/shop/${product.slug}`);

  const url = `${SITE_URL}${productPath(product)}`;
  const category = typeof product.category === "object" ? product.category : null;
  const gallery = [product.thumbnail, ...(product.gallery ?? [])].filter(Boolean);
  const validUntil = `${new Date().getFullYear() + 1}-12-31`;

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    description: clip(product.description || product.name, 500),
    image: gallery,
    sku: product.variants[0]?.sku,
    ...(category ? { category: category.name } : {}),
    brand: { "@type": "Brand", name: SITE.nameEn },
    offers: product.variants.map((variant) => ({
      "@type": "Offer",
      url,
      sku: variant.sku,
      name: variant.name,
      priceCurrency: "BDT",
      price: unitPrice(variant),
      priceValidUntil: validUntil,
      itemCondition: "https://schema.org/NewCondition",
      availability:
        (variant.isAvailable ?? true) && variant.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: SITE.name },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "BD",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
      },
    })),
    ...(product.rating && product.reviewCount
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount } }
      : {}),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
      ...(category ? [{ "@type": "ListItem", position: 3, name: category.name, item: `${SITE_URL}/shop?category=${encodeURIComponent(category.name)}` }] : []),
      { "@type": "ListItem", position: category ? 4 : 3, name: product.name, item: url },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c") }} />
      <ProductDetailClient idOrSlug={id} initialProduct={product} />
    </>
  );
}
