import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "আমাদের সম্পর্কে",
  description:
    "১৯৯৪ সালে ঢাকায় যাত্রা শুরু করা সুলতান বাজার — প্রাকৃতিক, প্রিজারভেটিভমুক্ত মশলা, খাঁটি সরিষার তেল ও রান্নার উপকরণ সরাসরি স্থানীয় কৃষকদের কাছ থেকে আপনার ঘরে পৌঁছে দিচ্ছে।",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "আমাদের সম্পর্কে | সুলতান বাজার",
    description:
      "ঐতিহ্যে শেকড়, আজকের জন্য তৈরি — সুলতান বাজারের গল্প, মূল্যবোধ ও শোরুম।",
    locale: "bn_BD",
    type: "website",
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
