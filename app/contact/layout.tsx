import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "যোগাযোগ",
  description:
    "সুলতান বাজারের শোরুম মোহাম্মদপুর, ঢাকা। ফোন +880 1746-818461। অর্ডার, ডেলিভারি বা পণ্য সম্পর্কে জানতে আমাদের সাথে যোগাযোগ করুন।",
  alternates: { canonical: "/contact" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
