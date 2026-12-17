"use client";

import { useState } from "react";
import { Heart, Star, Loader2, Package, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { TProduct } from "@/types/common";
import { useAddToCartMutation } from "@/redux/api/cartApi";
import { toast } from "sonner";
import { fbTrack } from "@/lib/fbpixel";
import { isLoggedIn } from "@/services/auth.services";
import Link from "next/link";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { addItemToLocalCart } from "@/redux/features/localCartSlice";
import { toggleWishlist } from "@/redux/features/wishlistSlice";

type ApiError = { data?: { message?: string } };
const getErrorMessage = (error: unknown, fallback: string) =>
    typeof error === "object" && error !== null && "data" in error
        ? ((error as ApiError).data?.message ?? fallback)
        : fallback;

export default function ProductCard({ product }: { product: TProduct }) {
    const [selectedVariantIndex] = useState(0);
    const [addToCart, { isLoading: isAdding }] = useAddToCartMutation();
    const [localAdding, setLocalAdding] = useState(false);
    const dispatch = useAppDispatch();
    const router = useRouter();
    const wishlistItems = useAppSelector(s => s.wishlist.items);
    const wishlisted = wishlistItems.some(i => i.productId === product._id);

    const variant = product.variants[selectedVariantIndex];
    if (!variant) return null;

    const price = variant.discountPrice ?? variant.price;
    const originalPrice = variant.price;
    const hasDiscount = !!variant.discountPrice;
    const discount = hasDiscount
        ? Math.round(((originalPrice - (variant.discountPrice ?? 0)) / originalPrice) * 100)
        : 0;

    const inStock = (variant.isAvailable ?? true) && variant.stock > 0;

    const trackAddToCart = () =>
        fbTrack("AddToCart", {
            content_ids: [product._id],
            content_type: "product",
            content_name: product.name,
            quantity: 1,
            value: price,
            currency: "BDT",
        });

    const handleAddToCart = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isLoggedIn()) {
            // Guest: save to localStorage cart
            setLocalAdding(true);
            dispatch(addItemToLocalCart({ product, variant, quantity: 1 }));
            trackAddToCart();
            toast.success(`${product.name} কার্টে যোগ হয়েছে!`);
            setTimeout(() => setLocalAdding(false), 600);
            return;
        }

        try {
            await addToCart({
                productId: product._id,
                variantId: variant._id,
                quantity: 1
            }).unwrap();
            trackAddToCart();
            toast.success(`${product.name} কার্টে যোগ হয়েছে!`);
        } catch (error: unknown) {
            toast.error(getErrorMessage(error, "কার্টে যোগ করা যায়নি"));
        }
    };

    const adding = isAdding || localAdding;

    const handleBuyNow = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        router.push(`/checkout?productId=${product._id}&variantId=${variant._id}&qty=1`);
    };

    return (
        <Link href={`/shop/${product.slug || product._id}`}>
            <div
                className="hover-lift bg-white rounded-2xl overflow-hidden flex flex-col h-full cursor-pointer group"
                style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}
            >
                {/* Image area */}
                <div className="relative aspect-square bg-gradient-to-br from-amber-50 to-orange-50 overflow-hidden">
                    {product.thumbnail ? (
                        <Image
                            src={product.thumbnail}
                            alt={product.name}
                            fill
                            className="object-cover transition-transform group-hover:scale-105"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-12 h-12 text-gray-300" aria-hidden="true" />
                        </div>
                    )}

                    {/* Wishlist */}
                    <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); dispatch(toggleWishlist({ productId: product._id, name: product.name, thumbnail: product.thumbnail, price, variantId: variant._id ?? "", variantName: variant.name ?? "" })); }}
                        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                        className="absolute top-2 right-2 z-10 w-8 h-8 bg-transparent flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                    >
                        <Heart
                            className="w-5 h-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
                            fill={wishlisted ? "#B5451B" : "none"}
                            stroke={wishlisted ? "#B5451B" : "#ffffff"}
                            strokeWidth={2}
                        />
                    </button>

                    {/* Discount badge */}
                    {discount > 0 && (
                        <span className="absolute top-2.5 left-2.5 z-10 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-green-500 text-white">
                            -{discount}%
                        </span>
                    )}
                </div>

                {/* Content */}
                <div className="p-3 flex flex-col flex-1">
                    <h3 className="font-bengali font-bold text-gray-900 text-[13px] leading-tight line-clamp-1 mb-0.5">
                        {product.name}
                    </h3>
                    <div className="flex items-center justify-between gap-2 mb-2">
                        <p className="text-[11px] text-gray-400 leading-tight line-clamp-1 min-w-0">
                            {product.tags?.[0] || "তাজা ও প্রাকৃতিক"}
                        </p>
                        {hasDiscount && (
                            <span className="text-[11px] text-gray-400 line-through flex-shrink-0">
                                ৳{originalPrice}
                            </span>
                        )}
                    </div>

                    {/* Price + rating */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="min-w-0 whitespace-nowrap">
                            <span className="text-[15px] font-bold" style={{ color: "#B5451B" }}>
                                ৳{price}
                            </span>
                        </div>
                        <div
                            className="flex items-center gap-0.5 flex-shrink-0"
                            aria-label={`Rated ${(product.rating ?? 0).toFixed(1)} out of 5 from ${product.reviewCount ?? 0} reviews`}
                        >
                            <Star className="w-3 h-3" fill="#D4860A" stroke="#D4860A" aria-hidden="true" />
                            <span className="text-[11px] font-semibold text-gray-700">
                                {(product.rating ?? 0).toFixed(1)}
                            </span>
                            <span className="text-[10px] text-gray-400">({product.reviewCount ?? 0})</span>
                        </div>
                    </div>

                    {/* Buy Now + add-to-cart icon */}
                    <div className="flex items-center gap-2 mt-auto">
                        <button
                            onClick={handleBuyNow}
                            disabled={!inStock}
                            className="flex-1 h-8 rounded-lg text-xs font-bold text-white transition-transform active:scale-95 cursor-pointer disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
                            style={{ background: "linear-gradient(135deg, #D4860A, #B5451B)" }}
                        >
                            Buy Now
                        </button>
                        <button
                            onClick={handleAddToCart}
                            disabled={!inStock || adding}
                            aria-label="Add to cart"
                            className="w-8 h-8 rounded-lg flex items-center justify-center bg-white transition-transform active:scale-95 cursor-pointer disabled:opacity-50 flex-shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
                            style={{ border: "1.5px solid #B5451B", color: "#B5451B" }}
                        >
                            {adding ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <ShoppingCart className="w-4 h-4" />
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </Link>
    );
}
