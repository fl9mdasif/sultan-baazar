"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ProductCardSkeleton } from "@/components/shared/skeletons";
import { useGetAllProductsQuery } from "@/redux/api/productApi";
import { TProduct } from "@/types/common";
import Link from "next/link";
import { useAppDispatch } from "@/redux/hooks";
import { hydrateWishlist } from "@/redux/features/wishlistSlice";

import ProductCard from "@/components/shared/ProductCard";

export default function FeaturedProducts() {
    const dispatch = useAppDispatch();
    useEffect(() => { dispatch(hydrateWishlist()); }, [dispatch]);
    const { data, isLoading, isError } = useGetAllProductsQuery({ isFeatured: true, limit: 8 });

    // console.log('fp', data);
    const products = data?.data || [];

    if (isLoading) {
        return (
            <section className="py-6 lg:py-12" style={{ background: "#FDF6EC" }}>
                <div className="flex items-center justify-between mb-4">
                    <div className="h-5 w-24 rounded bg-gray-200/80 animate-pulse" />
                    <div className="h-4 w-16 rounded bg-gray-200/80 animate-pulse" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-6">
                    {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
                </div>
            </section>
        );
    }

    if (isError) {
        return (
            <section className="py-12 lg:py-20 bg-red-50/30">
                <div className="container mx-auto px-4 text-center">
                    <div className="py-12 bg-white rounded-3xl border border-red-100 shadow-sm max-w-md mx-auto">
                        <p className="text-red-500 font-medium">পণ্য লোড করা যায়নি। আবার চেষ্টা করুন।</p>
                        <Button
                            variant="link"
                            className="mt-2 text-[#B5451B]"
                            onClick={() => window.location.reload()}
                        >
                            Try refreshing
                        </Button>
                    </div>
                </div>
            </section>
        );
    }

    const cardContainer = {
        hidden: {},
        show: { transition: { staggerChildren: 0.07 } },
    } as const;
    const cardItem = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
    };

    return (
        <section className="py-3 lg:py-12" style={{ background: "#FDF6EC" }}>
            <div>
                {/* Mobile section header */}
                {/* lg: centered headline + description with View All right-aligned */}
                <motion.div
                    className="hidden lg:flex lg:items-center lg:justify-between lg:mb-6"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                >
                    <div className="flex-1 text-center min-w-0">
                        <h2
                            className="text-3xl font-black text-gray-900 mb-2"
                            style={{ overflowWrap: "break-word", minWidth: 0 }}
                        >
                            আমাদের{" "}
                            <span style={{ color: "var(--brand-primary)" }}>সেরা বিক্রিত পণ্য</span>
                        </h2>
                        <p className="text-sm text-gray-500 truncate">
                            গ্রাহকদের সবচেয়ে প্রিয়, বারবার অর্ডার করা পণ্য
                        </p>
                    </div>
                    <Link
                        href="/shop"
                        className="flex-shrink-0 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] rounded"
                        style={{ color: "var(--brand-primary)" }}
                    >
                        সব দেখুন
                    </Link>
                </motion.div>

                {/* mobile: simple row */}
                <motion.div
                    className="flex items-center justify-between mb-4 lg:hidden"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                >
                    <h2 className="font-bengali text-[18px] font-bold text-gray-900">সেরা বিক্রিত পণ্য</h2>
                    <Link
                        href="/shop"
                        className="text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] rounded"
                        style={{ color: "var(--brand-primary)" }}
                    >
                        সব দেখুন
                    </Link>
                </motion.div>

                {products.length === 0 ? (
                    <div className="text-center py-10 text-gray-400 italic text-sm">
                        কোনো ফিচার্ড পণ্য পাওয়া যায়নি।
                    </div>
                ) : (
                    <motion.div
                        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-6"
                        variants={cardContainer}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.1 }}
                    >
                        {products.map((p: TProduct) => (
                            <motion.div key={p._id} variants={cardItem}>
                                <ProductCard product={p} />
                            </motion.div>
                        ))}
                    </motion.div>
                )}

                <div className="text-center mt-6 lg:mt-10 hidden lg:block">
                    <Link href="/shop">
                        <Button
                            size="lg"
                            className="rounded-full px-12 font-bold text-white shadow-xl transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
                            style={{ background: "linear-gradient(135deg, var(--brand-primary), var(--brand-gold))" }}
                        >
                            Explore Full Collection
                        </Button>
                    </Link>
                </div>
            </div>
        </section>
    );
}
