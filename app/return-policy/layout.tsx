import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "রিটার্ন ও রিফান্ড নীতি",
  description:
    "সুলতান বাজারের পণ্য ফেরত ও রিফান্ডের নিয়ম, সময়সীমা ও শর্তাবলি জানুন।",
  alternates: { canonical: "/return-policy" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
