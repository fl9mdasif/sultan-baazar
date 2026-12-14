"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Copy, Check, Truck } from "lucide-react";
import { toast } from "sonner";
import { useGetPromotionsQuery } from "@/redux/api/promotionApi";

const FALLBACK = { code: "SULTAN10", value: 10, type: "percentage" as const };
const SLIDE_COUNT = 3;

/** Compact, swipeable banner carousel — mobile only (desktop uses <Hero />). */
export default function MobileSlides() {
    const { data: promos } = useGetPromotionsQuery(undefined, {});
    const promo = promos && promos.length > 0 ? promos[0] : FALLBACK;
    const displayValue = promo.type === "percentage" ? `${promo.value}%` : `৳${promo.value}`;

    const trackRef = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);
    const [copied, setCopied] = useState(false);

    const handleScroll = () => {
        const el = trackRef.current;
        if (!el) return;
        const idx = Math.round(el.scrollLeft / el.clientWidth);
        setActive(Math.min(SLIDE_COUNT - 1, Math.max(0, idx)));
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(promo.code).then(() => {
            setCopied(true);
            toast.success("কুপন কোড কপি হয়েছে!");
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <section className="md:hidden pt-2 pb-1" aria-label="অফার">
            <div
                ref={trackRef}
                onScroll={handleScroll}
                className="flex snap-x snap-mandatory overflow-x-auto gap-2.5 scroll-smooth"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
                {/* Slide 1 — brand / shop CTA */}
                <div className="relative snap-center shrink-0 w-full h-32 rounded-2xl overflow-hidden">
                    <Image
                        src="/assets/hero/hero-lg.webp"
                        alt="সুলতান বাজার — খাঁটি মশলা ও রান্নার উপকরণ"
                        fill
                        sizes="100vw"
                        className="object-cover object-center"
                        priority
                    />
                    <div
                        className="absolute inset-0"
                        style={{ background: "linear-gradient(to right, rgba(10,5,0,0.72) 0%, rgba(10,5,0,0.4) 55%, transparent 90%)" }}
                    />
                    <div className="relative z-10 h-full flex flex-col justify-center px-4">
                        <h2 className="font-bengali text-[17px] font-bold text-white leading-tight">
                            ঘরের সব বাজার,<br />
                            <span style={{ color: "#F5D078" }}>এখন এক ঠিকানায়</span>
                        </h2>
                        <Link
                            href="/shop"
                            className="mt-2 self-start text-xs font-bengali font-bold text-white px-4 py-1.5 rounded-full border border-white/30"
                            style={{ background: "#b5441bcc" }}
                        >
                            কেনাকাটা করুন
                        </Link>
                    </div>
                </div>

                {/* Slide 2 — promo code */}
                <div
                    className="relative snap-center shrink-0 w-full h-32 rounded-2xl overflow-hidden flex items-center justify-between gap-3 px-4"
                    style={{ background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-primary-dark) 100%)" }}
                >
                    <div className="min-w-0">
                        <h2 className="text-xl font-black text-white leading-tight">
                            আজই <span style={{ color: "var(--brand-gold-light)" }}>{displayValue}</span> ছাড় পান
                        </h2>
                        <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[11px] text-white/70">ভাউচার কোড</span>
                            <button
                                onClick={handleCopy}
                                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md active:scale-95 transition-transform"
                                style={{ color: "var(--brand-gold-light)", border: "1.5px dashed var(--brand-gold-light)" }}
                                aria-label={`কুপন কোড ${promo.code} কপি করুন`}
                            >
                                {promo.code}
                                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            </button>
                        </div>
                        {/* <Link
                            href="/shop"
                            className="mt-2 inline-block text-xs font-bold px-4 py-1.5 rounded-full bg-white"
                            style={{ color: "var(--brand-primary)" }}
                        >
                            অফারটি দেখুন
                        </Link> */}
                    </div>
                    <div
                        className="shrink-0 w-16 h-16 rounded-full flex flex-col items-center justify-center"
                        style={{ background: "var(--brand-gold-light)" }}
                    >
                        <span className="text-lg font-black leading-none" style={{ color: "var(--brand-primary-dark)" }}>{displayValue}</span>
                        <span className="text-[9px] font-bold" style={{ color: "var(--brand-primary-dark)" }}>ছাড়</span>
                    </div>
                </div>

                {/* Slide 3 — free delivery */}
                <div
                    className="relative snap-center shrink-0 w-full h-32 rounded-2xl overflow-hidden flex items-center gap-3 px-4"
                    style={{ background: "linear-gradient(135deg, #1f3a2e 0%, #2f5d46 100%)" }}
                >
                    <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                        <Truck className="w-6 h-6 text-white" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="font-bengali text-base font-bold text-white leading-tight">
                            ৳১,০০০+ অর্ডারে ফ্রি ডেলিভারি
                        </h2>
                        <p className="font-bengali text-[11px] text-white/75 mt-0.5">
                            ১০০% খাঁটি পণ্য · ক্যাশ অন ডেলিভারি · সারা বাংলাদেশে
                        </p>
                    </div>
                </div>
            </div>

            {/* Dots */}
            <div className="flex justify-center gap-1.5 mt-2" aria-hidden="true">
                {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
                    <span
                        key={i}
                        className="h-1.5 rounded-full transition-all"
                        style={{
                            width: i === active ? 16 : 6,
                            background: i === active ? "var(--brand-primary)" : "rgba(181,69,27,0.25)",
                        }}
                    />
                ))}
            </div>
        </section>
    );
}
