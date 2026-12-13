"use client";

import { motion, type Variants } from "framer-motion";
import { useEffect, useRef } from "react";
import { ChevronRight, Leaf, Shield, Factory, Truck, Tag } from "lucide-react";

const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07 } },
};
const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

const features = [
    {
        Icon: Leaf,
        title: "১০০% প্রাকৃতিক উপাদান",
        sub: "খাঁটি ও নির্ভেজাল",
        desc: "কোনো কৃত্রিম রং, ফ্লেভার বা সংযোজন নেই।",
    },
    {
        Icon: Shield,
        title: "প্রিজার্ভেটিভ মুক্ত",
        sub: "ফ্রেশ ও স্বাস্থ্যকর",
        desc: "প্রতিটি প্যাকেটে শুধু তাজা ও খাঁটি স্বাদ।",
    },
    {
        Icon: Factory,
        title: "নিজস্ব প্রক্রিয়াজাত",
        sub: "কঠোর মান নিয়ন্ত্রণ",
        desc: "নিজস্ব কারখানায় স্বাস্থ্যসম্মত উপায়ে প্রস্তুত।",
    },
    {
        Icon: Truck,
        title: "দ্রুত ডেলিভারি",
        sub: "ঘরের দুয়ারে",
        desc: "দেশজুড়ে দ্রুত ডেলিভারি, সরাসরি আপনার ঠিকানায়।",
    },
    {
        Icon: Tag,
        title: "সেরা মূল্য",
        sub: "মধ্যস্বত্বভোগীহীন",
        desc: "সরাসরি উৎস থেকে সংগ্রহ, তাই দামেও সাশ্রয়।",
    },
];

export default function WhyChooseUs() {
    const trackRef = useRef<HTMLDivElement>(null);

    const pausedRef = useRef(false);
    const holdUntil = useRef(0);

    const advance = () => {
        const el = trackRef.current;
        const card = el?.children[0] as HTMLElement | undefined;
        if (!el || !card) return;
        const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "12");
        el.scrollTo({ left: el.scrollLeft + step, behavior: "smooth" });
    };

    // Seamless loop (cards are rendered twice on mobile) + slow auto-advance.
    useEffect(() => {
        const el = trackRef.current;
        if (!el) return;
        const setWidth = () => {
            const clone = el.children[features.length] as HTMLElement | undefined;
            const first = el.children[0] as HTMLElement | undefined;
            return clone && first ? clone.offsetLeft - first.offsetLeft : 0;
        };
        const onScroll = () => {
            const w = setWidth();
            if (w > 0 && el.scrollLeft >= w) el.scrollLeft -= w; // invisible jump back to the first set
        };
        const pause = () => { pausedRef.current = true; };
        const resume = () => { pausedRef.current = false; };
        el.addEventListener("scroll", onScroll, { passive: true });
        el.addEventListener("pointerdown", pause);
        el.addEventListener("pointerup", resume);
        el.addEventListener("pointerleave", resume);
        el.addEventListener("mouseenter", pause);
        el.addEventListener("mouseleave", resume);

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const id = reduce ? 0 : window.setInterval(() => {
            if (pausedRef.current || Date.now() < holdUntil.current) return;
            if (el.scrollWidth <= el.clientWidth + 4) return; // desktop grid: nothing to scroll
            advance();
        }, 4500);

        return () => {
            if (id) window.clearInterval(id);
            el.removeEventListener("scroll", onScroll);
            el.removeEventListener("pointerdown", pause);
            el.removeEventListener("pointerup", resume);
            el.removeEventListener("pointerleave", resume);
            el.removeEventListener("mouseenter", pause);
            el.removeEventListener("mouseleave", resume);
        };
    }, []);

    return (
        <section className="py-8 lg:py-12" style={{ background: "var(--brand-cream)" }}>
            <div className="container mx-auto max-w-5xl">
                {/* Header */}
                <motion.div
                    className="text-center mb-8"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                >
                    <h2 className="font-bengali text-2xl lg:text-4xl font-bold text-gray-900 mb-2">
                        কেন <span style={{ color: "var(--brand-primary)" }}>সুলতান বাজার</span> বেছে নেবেন?
                    </h2>
                    <p className="text-gray-500 text-sm truncate">
                        মান, বিশ্বাস ও যত্ন — প্রতিটি অর্ডারে
                    </p>
                </motion.div>

                {/* Feature cards directly on cream background — no outer wrapper card */}
                <div className="relative">
                <motion.div
                    ref={trackRef}
                    className="flex md:grid md:grid-cols-3 gap-3 lg:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none pb-2 md:pb-0"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                    variants={container}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.1 }}
                >
                    {features.map((f) => (
                        <motion.div
                            key={f.title}
                            variants={item}
                            className="hover-lift rounded-2xl p-4 lg:p-5 flex flex-col gap-2 bg-white shrink-0 basis-[72%] sm:basis-[45%] md:basis-auto snap-start"
                            style={{ border: "1px solid #F0E6D3" }}
                        >
                            <div
                                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ background: "color-mix(in srgb, var(--brand-primary) 10%, transparent)", color: "var(--brand-primary)" }}
                                aria-hidden="true"
                            >
                                <f.Icon width={18} height={18} />
                            </div>
                            <div>
                                <h3 className="font-bengali text-sm lg:text-base font-bold text-gray-900 leading-tight">
                                    {f.title}
                                </h3>
                                <p className="text-[10px] lg:text-xs font-semibold mt-0.5" style={{ color: "var(--brand-primary)" }}>
                                    {f.sub}
                                </p>
                            </div>
                            <p className="text-gray-500 text-[11px] lg:text-xs leading-relaxed">{f.desc}</p>
                        </motion.div>
                    ))}
                    {/* Clones for the seamless mobile loop */}
                    {features.map((f) => (
                        <div
                            key={"clone-" + f.title}
                            aria-hidden="true"
                            className="hover-lift rounded-2xl p-4 lg:p-5 flex flex-col gap-2 bg-white shrink-0 basis-[72%] sm:basis-[45%] md:basis-auto snap-start md:hidden"
                            style={{ border: "1px solid #F0E6D3" }}
                        >
                            <div
                                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ background: "color-mix(in srgb, var(--brand-primary) 10%, transparent)", color: "var(--brand-primary)" }}
                                aria-hidden="true"
                            >
                                <f.Icon width={18} height={18} />
                            </div>
                            <div>
                                <h3 className="font-bengali text-sm lg:text-base font-bold text-gray-900 leading-tight">
                                    {f.title}
                                </h3>
                                <p className="text-[10px] lg:text-xs font-semibold mt-0.5" style={{ color: "var(--brand-primary)" }}>
                                    {f.sub}
                                </p>
                            </div>
                            <p className="text-gray-500 text-[11px] lg:text-xs leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </motion.div>
                <div className="md:hidden pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[var(--brand-cream)] to-transparent" aria-hidden="true" />
                <button
                    type="button"
                    onClick={() => { holdUntil.current = Date.now() + 6000; advance(); }}
                    aria-label="পরবর্তী"
                    className="md:hidden absolute right-1 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-md active:scale-95 transition-transform cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
                    style={{ border: "1px solid #F0E6D3", color: "var(--brand-primary)" }}
                >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
                </div>
            </div>
        </section>
    );
}
