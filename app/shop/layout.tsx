import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "সব পণ্য — মশলা, তেল ও রান্নার উপকরণ",
  description:
    "সুলতান বাজারের সব পণ্য: ১০০% প্রাকৃতিক মশলা, খাঁটি সরিষার তেল ও রান্নার প্রয়োজনীয় উপকরণ। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।",
  alternates: { canonical: "/shop" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
